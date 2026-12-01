import {
  createApi,
  fetchBaseQuery,
  type BaseQueryFn,
  type FetchArgs,
  type FetchBaseQueryError,
} from "@reduxjs/toolkit/query/react";
import { tagTypesList } from "../tagTypes";
import { getBaseUrl } from "../../helpers/config/envConfig";
import { clearAuth } from "../features/auth/authSlice";
import {
  clearAuthTokens,
  getAccessToken,
  getRefreshToken,
  setAuthTokens,
} from "@/utils/authStorage";

const SIGN_IN_PATH = "/sign-in";

// The backend only accepts `Authorization: Bearer <token>` and sends no
// Access-Control-Allow-Credentials, so requests must not use credentials.
const rawBaseQuery = fetchBaseQuery({
  baseUrl: getBaseUrl(),
  prepareHeaders: (headers) => {
    const token = getAccessToken();
    if (token && !headers.has("Authorization")) {
      headers.set("Authorization", `Bearer ${token}`);
    }
    return headers;
  },
});

// Public auth endpoints: a 401 there is a real answer (wrong password, bad code), not an expired session.
const PUBLIC_AUTH_PATHS = [
  "/auth/login",
  "/auth/refresh",
  "/auth/register",
  "/auth/forgot-password",
  "/auth/reset-password",
  "/auth/verify-email",
  "/auth/resend-verification",
  "/auth/verify-reset-code",
  "/staff/accept-invite",
  "/auth/change-password", // 401 here means "wrong current password"
];

const requestPath = (args: string | FetchArgs) => (typeof args === "string" ? args : args.url);
const isPublicAuthCall = (args: string | FetchArgs) =>
  PUBLIC_AUTH_PATHS.some((p) => requestPath(args).startsWith(p));

type RefreshOutcome = "refreshed" | "rejected" | "unavailable";

/**
 * Rotate the token pair once. The backend keeps one refresh-token hash per user and
 * rejects a reused token, so concurrent refreshes would log the user out: all callers
 * share one in-flight promise, and a rejection is ignored if another tab already rotated.
 */
const refreshSession = async (): Promise<RefreshOutcome> => {
  const refreshToken = getRefreshToken();
  if (!refreshToken) return "rejected";
  try {
    const res = await fetch(`${getBaseUrl()}/auth/refresh`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ refreshToken }),
    });
    if (res.ok) {
      const body = await res.json();
      setAuthTokens(body.data);
      return "refreshed";
    }
    if (getRefreshToken() !== refreshToken) return "refreshed"; // rotated elsewhere meanwhile
    return res.status === 401 || res.status === 403 ? "rejected" : "unavailable";
  } catch {
    return "unavailable"; // network error: keep the session, let the caller see its 401
  }
};

let refreshInFlight: Promise<RefreshOutcome> | null = null;

export const refreshSessionOnce = () => {
  refreshInFlight ??= refreshSession().finally(() => {
    refreshInFlight = null;
  });
  return refreshInFlight;
};

const endSession = (dispatch?: (action: ReturnType<typeof clearAuth>) => unknown) => {
  clearAuthTokens();
  dispatch?.(clearAuth());
  if (!window.location.pathname.startsWith(SIGN_IN_PATH)) {
    window.location.assign(SIGN_IN_PATH);
  }
};

const baseQueryWithReauth: BaseQueryFn<string | FetchArgs, unknown, FetchBaseQueryError> = async (
  args,
  api,
  extraOptions,
) => {
  const result = await rawBaseQuery(args, api, extraOptions);
  if (result.error?.status !== 401 || isPublicAuthCall(args)) return result;

  const outcome = await refreshSessionOnce();
  if (outcome === "refreshed") return rawBaseQuery(args, api, extraOptions);
  if (outcome === "rejected") endSession(api.dispatch);
  return result;
};

/**
 * fetch() with the same Bearer + refresh handling, for calls that can't go through
 * RTK Query (binary PDF downloads, multipart uploads). `path` is relative to the API base.
 */
export const authorizedFetch = async (path: string, init: RequestInit = {}) => {
  const send = () => {
    const headers = new Headers(init.headers);
    const token = getAccessToken();
    if (token) headers.set("Authorization", `Bearer ${token}`);
    return fetch(`${getBaseUrl()}${path}`, { ...init, headers });
  };
  const res = await send();
  if (res.status !== 401) return res;
  const outcome = await refreshSessionOnce();
  if (outcome === "refreshed") return send();
  if (outcome === "rejected") endSession();
  return res;
};

export const baseApi = createApi({
  reducerPath: "api",
  baseQuery: baseQueryWithReauth,
  endpoints: () => ({}),
  tagTypes: tagTypesList,
});

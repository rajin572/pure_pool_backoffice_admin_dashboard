import Cookies from "js-cookie";
import type { IAuthTokens } from "@/types";

// Every place that reads or writes auth cookies goes through this file, so the
// name/path/sameSite stay identical (otherwise the browser keeps duplicates).
// Nothing auth-related goes to localStorage or sessionStorage.
export const ACCESS_TOKEN_COOKIE = "pure_pool_backoffice_admin_accessToken";
export const REFRESH_TOKEN_COOKIE = "pure_pool_backoffice_admin_refreshToken";
// "Remember me" choice ("0" = session cookies), so a token refresh keeps the same lifetime.
const REMEMBER_COOKIE = "pure_pool_backoffice_admin_remember";
// Left over from the old OTP flow; removed on logout.
const LEGACY_COOKIES = [
  "pure_pool_backoffice_admin_forgetToken",
  "pure_pool_backoffice_admin_forgetOtpMatchToken",
];

// Earlier builds kept the auth slice and the remember flag in localStorage; remove them.
try {
  localStorage.removeItem("persist:pure_pool_backoffice");
  localStorage.removeItem("pp_admin_remember");
} catch {
  /* storage blocked: nothing to clean */
}

const cookieOptions = (remember: boolean): Cookies.CookieAttributes => ({
  path: "/",
  sameSite: "lax",
  secure: window.location.protocol === "https:",
  // 30 days = backend REFRESH_TOKEN_DAYS; without "remember me" they end with the browser session.
  ...(remember ? { expires: 30 } : {}),
});

export const getAccessToken = () => Cookies.get(ACCESS_TOKEN_COOKIE);
export const getRefreshToken = () => Cookies.get(REFRESH_TOKEN_COOKIE);

/** A session may exist: an access token, or a refresh token that can mint one. */
export const hasSession = () => !!getAccessToken() || !!getRefreshToken();

/** Store the token pair. `remember` is set at login; refreshes reuse the stored choice. */
export const setAuthTokens = ({ accessToken, refreshToken }: IAuthTokens, remember?: boolean) => {
  if (remember !== undefined) {
    Cookies.set(REMEMBER_COOKIE, remember ? "1" : "0", { path: "/", sameSite: "lax", expires: 365 });
  }
  const options = cookieOptions(remember ?? Cookies.get(REMEMBER_COOKIE) !== "0");
  Cookies.set(ACCESS_TOKEN_COOKIE, accessToken, options);
  Cookies.set(REFRESH_TOKEN_COOKIE, refreshToken, options);
};

export const clearAuthTokens = () => {
  for (const name of [ACCESS_TOKEN_COOKIE, REFRESH_TOKEN_COOKIE, ...LEGACY_COOKIES]) {
    Cookies.remove(name, { path: "/" });
  }
};

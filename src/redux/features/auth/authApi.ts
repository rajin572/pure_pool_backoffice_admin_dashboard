import { baseApi } from "../../api/baseApi";
import { tagTypes } from "../../tagTypes";
import type { IApiResponse, IAuthTokens, ISessionUser } from "@/types";

// Postman folder "Authentication" (+ GET /auth/me as the session check).
const auth_url = "/auth";

type TMessage = IApiResponse<{ message: string }>;

const authApi = baseApi.injectEndpoints({
  endpoints: (build) => ({
    getMe: build.query<IApiResponse<ISessionUser>, void>({
      query: () => ({ url: `${auth_url}/me` }),
      providesTags: [tagTypes.auth],
    }),
    login: build.mutation<
      IApiResponse<IAuthTokens & { user: ISessionUser }>,
      { body: { email: string; password: string } }
    >({
      query: (req) => ({ url: `${auth_url}/login`, method: "POST", body: req.body }),
    }),
    logout: build.mutation<TMessage, void>({
      query: () => ({ url: `${auth_url}/logout`, method: "POST" }),
    }),
    forgotPassword: build.mutation<TMessage, { body: { email: string } }>({
      query: (req) => ({ url: `${auth_url}/forgot-password`, method: "POST", body: req.body }),
    }),
    verifyResetCode: build.mutation<
      IApiResponse<{ resetToken: string; expiresInMinutes: number }>,
      { body: { email: string; code: string } }
    >({
      query: (req) => ({ url: `${auth_url}/verify-reset-code`, method: "POST", body: req.body }),
    }),
    resetPassword: build.mutation<TMessage, { body: { resetToken: string; newPassword: string } }>({
      query: (req) => ({ url: `${auth_url}/reset-password`, method: "POST", body: req.body }),
    }),
    acceptStaffInvite: build.mutation<TMessage, { body: { token: string; password: string } }>({
      query: (req) => ({ url: "/staff/accept-invite", method: "POST", body: req.body }),
    }),
  }),
});

export const {
  useGetMeQuery,
  useLoginMutation,
  useLogoutMutation,
  useForgotPasswordMutation,
  useVerifyResetCodeMutation,
  useResetPasswordMutation,
  useAcceptStaffInviteMutation,
} = authApi;

export default authApi;

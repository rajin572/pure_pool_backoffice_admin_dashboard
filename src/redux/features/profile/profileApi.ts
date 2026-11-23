import type { IApiResponse, IChangePasswordPayload, ISessionUser, IUpdateProfilePayload } from "@/types";
import { baseApi } from "../../api/baseApi";
import { tagTypes } from "../../tagTypes";

// Postman folder "User". Reading the profile is `useGetMeQuery` (GET /auth/me, authApi.ts):
// the sidebar, the top bar and this page all share that one request.
const profileApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    updateProfile: builder.mutation<IApiResponse<ISessionUser>, { body: IUpdateProfilePayload }>({
      query: (req) => ({ url: "/auth/me", method: "PATCH", body: req.body }),
      // Refetches GET /auth/me so every place that shows the user updates.
      invalidatesTags: [tagTypes.auth],
    }),

    // The backend revokes every session on success: the caller signs the user out.
    changePassword: builder.mutation<IApiResponse<{ message: string }>, { body: IChangePasswordPayload }>({
      query: (req) => ({ url: "/auth/change-password", method: "POST", body: req.body }),
    }),
  }),
});

export const { useUpdateProfileMutation, useChangePasswordMutation } = profileApi;

export default profileApi;

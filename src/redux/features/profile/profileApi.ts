import {
  IGetProfileResponse,
  IUpdateProfileResponse,
  IChangePasswordResponse,
  IUpdateProfilePayload,
  IChangePasswordPayload,
} from "@/types";
import { baseApi } from "../../api/baseApi";
import { tagTypes } from "../../tagTypes";

const profileApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    getProfile: builder.query<IGetProfileResponse, void>({
      query: () => ({
        url: "/admin/profile",
        method: "GET",
      }),
      providesTags: [tagTypes.profile],
    }),

    updateProfile: builder.mutation<
      IUpdateProfileResponse,
      { body: FormData | IUpdateProfilePayload }
    >({
      query: (req) => ({
        url: "/admin/profile",
        method: "PATCH",
        body: req.body,
      }),
      invalidatesTags: [tagTypes.profile],
    }),

    changePassword: builder.mutation<
      IChangePasswordResponse,
      { body: IChangePasswordPayload }
    >({
      query: (req) => ({
        url: "/admin/profile/change-password",
        method: "POST",
        body: req.body,
      }),
    }),
  }),
});

export const {
  useGetProfileQuery,
  useUpdateProfileMutation,
  useChangePasswordMutation,
} = profileApi;

export default profileApi;


import { baseApi } from '../../api/baseApi';
import { tagTypes } from '../../tagTypes';
import {
  IGetSignupsResponse,
  ISignupDetailResponse,
  IApproveSignupPayload,
  ITurnDownSignupPayload,
  IUpdatePoolDetailsPayload,
} from '@/types';

export const signupsApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    getSignups: builder.query<
      IGetSignupsResponse,
      { page?: number; limit?: number; searchTerm?: string; status?: string } | void
    >({
      query: (params) => ({
        url: '/admin/signups',
        method: 'GET',
        params: params || undefined,
      }),
      providesTags: [tagTypes.signups],
    }),
    getSignupById: builder.query<ISignupDetailResponse, string | number>({
      query: (id) => ({
        url: `/admin/signups/${id}`,
        method: 'GET',
      }),
      providesTags: [tagTypes.signups],
    }),
    approveSignup: builder.mutation<ISignupDetailResponse, IApproveSignupPayload>({
      query: ({ id }) => ({
        url: `/admin/signups/${id}/approve`,
        method: 'POST',
      }),
      invalidatesTags: [tagTypes.signups],
    }),
    turndownSignup: builder.mutation<ISignupDetailResponse, ITurnDownSignupPayload>({
      query: ({ id, reason }) => ({
        url: `/admin/signups/${id}/turn-down`,
        method: 'POST',
        body: { reason },
      }),
      invalidatesTags: [tagTypes.signups],
    }),
    updateSignupPoolDetails: builder.mutation<
      ISignupDetailResponse,
      IUpdatePoolDetailsPayload
    >({
      query: ({ id, pool }) => ({
        url: `/admin/signups/${id}/pool-details`,
        method: 'PATCH',
        body: pool,
      }),
      invalidatesTags: [tagTypes.signups],
    }),
  }),
});

export const {
  useGetSignupsQuery,
  useGetSignupByIdQuery,
  useApproveSignupMutation,
  useTurndownSignupMutation,
  useUpdateSignupPoolDetailsMutation,
} = signupsApi;

export default signupsApi;


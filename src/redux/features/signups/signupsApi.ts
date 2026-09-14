import { baseApi } from '../../api/baseApi';
import { tagTypes } from '../../tagTypes';
import {
  IGetSignupsResponse,
  ISignupDetailResponse,
  IApproveSignupPayload,
  ITurnDownSignupPayload,
  IUpdatePoolDetailsPayload,
  ISignup,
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
    updateSignupAccount: builder.mutation<
      ISignupDetailResponse,
      { id: number | string; data: Partial<ISignup> }
    >({
      query: ({ id, data }) => ({
        url: `/admin/signups/${id}/account`,
        method: 'PATCH',
        body: data,
      }),
      invalidatesTags: [tagTypes.signups],
    }),
    deleteSignup: builder.mutation<{ success: boolean; message: string }, number | string>({
      query: (id) => ({
        url: `/admin/signups/${id}`,
        method: 'DELETE',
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
  useUpdateSignupAccountMutation,
  useDeleteSignupMutation,
} = signupsApi;

export default signupsApi;


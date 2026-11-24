import { baseApi } from '../../api/baseApi';
import { tagTypes } from '../../tagTypes';
import { IGetSignupsResponse, IGetSignupsParams, ISignupDetailResponse } from '@/types';

export const signupsApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    getSignups: builder.query<IGetSignupsResponse, IGetSignupsParams | void>({
      query: (params) => ({
        url: '/signups',
        method: 'GET',
        params: params || undefined,
      }),
      providesTags: [tagTypes.signups],
    }),
    getSignupById: builder.query<ISignupDetailResponse, string>({
      query: (id) => ({
        url: `/signups/${id}`,
        method: 'GET',
      }),
      providesTags: [tagTypes.signups],
    }),
    reviewSignup: builder.mutation<
      ISignupDetailResponse,
      { params: { id: string }; body: { approve: boolean; reason?: string } }
    >({
      query: (req) => ({ url: `/signups/${req.params.id}/review`, method: 'POST', body: req.body }),
      invalidatesTags: [tagTypes.signups, tagTypes.customers, tagTypes.quotes],
    }),
  }),
});

export const {
  useGetSignupsQuery,
  useGetSignupByIdQuery,
  useReviewSignupMutation,
} = signupsApi;

export default signupsApi;

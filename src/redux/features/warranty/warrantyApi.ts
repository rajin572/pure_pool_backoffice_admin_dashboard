import { baseApi } from '../../api/baseApi';
import { tagTypes } from '../../tagTypes';
import {
  IGetWarrantyClaimsParams,
  IGetWarrantyClaimsResponse,
  IGetWarrantyClaimResponse,
  ICreateWarrantyClaimBody,
  ICreateWarrantyClaimResponse,
  IUpdateWarrantyClaimBody,
  IUpdateWarrantyClaimResponse,
} from '@/types';

export const warrantyApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    getWarrantyClaims: builder.query<IGetWarrantyClaimsResponse, IGetWarrantyClaimsParams | void>({
      query: (params) => ({ url: '/warranty-claims', method: 'GET', params: params || undefined }),
      providesTags: [tagTypes.warrantyClaims],
    }),

    getWarrantyClaimById: builder.query<IGetWarrantyClaimResponse, string>({
      query: (id) => ({ url: `/warranty-claims/${id}`, method: 'GET' }),
      providesTags: [tagTypes.warrantyClaims],
    }),

    // Opening a claim marks the machine "repair needed"; resolving it puts it back: hence the pools tag.
    createWarrantyClaim: builder.mutation<ICreateWarrantyClaimResponse, { body: ICreateWarrantyClaimBody }>({
      query: (req) => ({ url: '/warranty-claims', method: 'POST', body: req.body }),
      invalidatesTags: [tagTypes.warrantyClaims, tagTypes.pools],
    }),

    updateWarrantyClaim: builder.mutation<
      IUpdateWarrantyClaimResponse,
      { params: { id: string }; body: IUpdateWarrantyClaimBody }
    >({
      query: (req) => ({ url: `/warranty-claims/${req.params.id}`, method: 'PATCH', body: req.body }),
      invalidatesTags: [tagTypes.warrantyClaims, tagTypes.pools],
    }),
  }),
});

export const {
  useGetWarrantyClaimsQuery,
  useGetWarrantyClaimByIdQuery,
  useCreateWarrantyClaimMutation,
  useUpdateWarrantyClaimMutation,
} = warrantyApi;

export default warrantyApi;

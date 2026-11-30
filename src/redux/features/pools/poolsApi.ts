import { baseApi } from '../../api/baseApi';
import { tagTypes } from '../../tagTypes';
import {
  IGetPoolEquipmentResponse,
  IGetPoolWaterResponse,
  IGetPoolCorrectionsResponse,
  IGetPoolCorrectionsParams,
  IReviewCorrectionResponse,
  IReviewCorrectionBody,
  ICreateEquipmentPayload,
  ICreateEquipmentResponse,
  IUpdateEquipmentPayload,
  IUpdateEquipmentResponse,
  IGetExtraVisitEntitlementsResponse,
  IGetPoolsResponse,
  IGetPoolsParams,
  IGetPoolDocumentsResponse,
  ICreateDocumentPayload,
  ICreateDocumentResponse,
} from '@/types';

export const poolsApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    getPools: builder.query<IGetPoolsResponse, IGetPoolsParams | void>({
      query: (params) => ({ url: '/pools', method: 'GET', params: params || undefined }),
      providesTags: [tagTypes.pools],
    }),
    getPoolEquipment: builder.query<IGetPoolEquipmentResponse, string>({
      query: (poolId) => ({ url: `/pools/${poolId}/equipment`, method: 'GET', params: { limit: 100 } }),
      providesTags: [tagTypes.pools],
    }),
    getPoolWater: builder.query<IGetPoolWaterResponse, string>({
      query: (poolId) => ({ url: `/pools/${poolId}/water`, method: 'GET' }),
      providesTags: [tagTypes.pools],
    }),
    createEquipment: builder.mutation<ICreateEquipmentResponse, { body: ICreateEquipmentPayload }>({
      query: (req) => ({ url: '/equipment', method: 'POST', body: req.body }),
      invalidatesTags: [tagTypes.pools],
    }),
    updateEquipment: builder.mutation<
      IUpdateEquipmentResponse,
      { params: { id: string }; body: IUpdateEquipmentPayload }
    >({
      query: (req) => ({ url: `/equipment/${req.params.id}`, method: 'PATCH', body: req.body }),
      invalidatesTags: [tagTypes.pools],
    }),
    getPoolCorrections: builder.query<IGetPoolCorrectionsResponse, IGetPoolCorrectionsParams | void>({
      query: (params) => ({ url: '/pool-corrections', method: 'GET', params: params || undefined }),
      providesTags: [tagTypes.poolCorrections],
    }),
    reviewPoolCorrection: builder.mutation<
      IReviewCorrectionResponse,
      { params: { id: string }; body: IReviewCorrectionBody }
    >({
      query: (req) => ({ url: `/pool-corrections/${req.params.id}/review`, method: 'POST', body: req.body }),
      invalidatesTags: [tagTypes.poolCorrections, tagTypes.pools],
    }),
    getPoolDocuments: builder.query<IGetPoolDocumentsResponse, string>({
      query: (poolId) => ({ url: '/documents', method: 'GET', params: { poolId, limit: 100 } }),
      providesTags: [tagTypes.pools],
    }),
    createDocument: builder.mutation<ICreateDocumentResponse, { body: ICreateDocumentPayload }>({
      query: (req) => ({ url: '/documents', method: 'POST', body: req.body }),
      invalidatesTags: [tagTypes.pools],
    }),
    getPoolExtraVisitEntitlements: builder.query<IGetExtraVisitEntitlementsResponse, string>({
      query: (poolId) => ({ url: `/pools/${poolId}/extra-visit-entitlements`, method: 'GET' }),
      providesTags: [tagTypes.pools],
    }),
  }),
});

export const {
  useGetPoolsQuery,
  useGetPoolEquipmentQuery,
  useGetPoolWaterQuery,
  useCreateEquipmentMutation,
  useUpdateEquipmentMutation,
  useGetPoolCorrectionsQuery,
  useReviewPoolCorrectionMutation,
  useGetPoolDocumentsQuery,
  useCreateDocumentMutation,
  useGetPoolExtraVisitEntitlementsQuery,
} = poolsApi;

export default poolsApi;

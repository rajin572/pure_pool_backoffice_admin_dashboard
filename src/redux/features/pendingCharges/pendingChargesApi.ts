import { baseApi } from '../../api/baseApi';
import { tagTypes } from '../../tagTypes';
import {
  IGetPendingChargesResponse,
  IGetPendingChargesParams,
  IReviewPendingChargeResponse,
  IReviewPendingChargeBody,
  IInvoicePendingChargeResponse,
  IInvoicePendingChargeBody,
  ICreatePendingChargeBody,
  ICreatePendingChargeResponse,
} from '@/types';

export const pendingChargesApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    getPendingCharges: builder.query<IGetPendingChargesResponse, IGetPendingChargesParams | void>({
      query: (params) => ({ url: '/pending-charges', method: 'GET', params: params || undefined }),
      providesTags: [tagTypes.pendingCharges],
    }),

    createPendingCharge: builder.mutation<ICreatePendingChargeResponse, { body: ICreatePendingChargeBody }>({
      query: (req) => ({ url: '/pending-charges', method: 'POST', body: req.body }),
      invalidatesTags: [tagTypes.pendingCharges, tagTypes.invoices],
    }),

    reviewPendingCharge: builder.mutation<
      IReviewPendingChargeResponse,
      { params: { id: string }; body: IReviewPendingChargeBody }
    >({
      query: (req) => ({ url: `/pending-charges/${req.params.id}/review`, method: 'POST', body: req.body }),
      invalidatesTags: [tagTypes.pendingCharges, tagTypes.invoices],
    }),

    invoicePendingCharge: builder.mutation<
      IInvoicePendingChargeResponse,
      { params: { id: string }; body: IInvoicePendingChargeBody }
    >({
      query: (req) => ({ url: `/pending-charges/${req.params.id}/invoice`, method: 'POST', body: req.body }),
      invalidatesTags: [tagTypes.pendingCharges, tagTypes.invoices],
    }),
  }),
});

export const {
  useGetPendingChargesQuery,
  useCreatePendingChargeMutation,
  useReviewPendingChargeMutation,
  useInvoicePendingChargeMutation,
} = pendingChargesApi;

export default pendingChargesApi;

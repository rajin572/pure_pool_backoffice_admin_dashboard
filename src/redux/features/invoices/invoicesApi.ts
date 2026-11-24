import { baseApi } from '../../api/baseApi';
import { tagTypes } from '../../tagTypes';
import {
  IGetInvoicesResponse,
  IGetInvoicesParams,
  IInvoiceDetailResponse,
  IGetInvoiceSummaryResponse,
  IGetNextInvoiceNumberResponse,
  ICreateInvoicePayload,
  ICreateInvoiceResponse,
  IVoidInvoiceBody,
} from '@/types';

export const invoicesApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    getInvoices: builder.query<IGetInvoicesResponse, IGetInvoicesParams | void>({
      query: (params) => ({ url: '/invoices', method: 'GET', params: params || undefined }),
      providesTags: [tagTypes.invoices],
    }),

    getInvoiceById: builder.query<IInvoiceDetailResponse, string>({
      query: (id) => ({ url: `/invoices/${id}`, method: 'GET' }),
      providesTags: [tagTypes.invoices],
    }),

    getInvoiceSummary: builder.query<IGetInvoiceSummaryResponse, void>({
      query: () => ({ url: '/invoices/summary', method: 'GET' }),
      providesTags: [tagTypes.invoices],
    }),

    getNextInvoiceNumber: builder.query<IGetNextInvoiceNumberResponse, void>({
      query: () => ({ url: '/invoices/next-number', method: 'GET' }),
    }),

    createInvoice: builder.mutation<ICreateInvoiceResponse, { body: ICreateInvoicePayload }>({
      query: (req) => ({ url: '/invoices', method: 'POST', body: req.body }),
      invalidatesTags: [tagTypes.invoices],
    }),

    issueInvoice: builder.mutation<IInvoiceDetailResponse, { params: { id: string } }>({
      query: (req) => ({ url: `/invoices/${req.params.id}/issue`, method: 'POST' }),
      invalidatesTags: [tagTypes.invoices],
    }),

    sendInvoiceReminder: builder.mutation<
      { success: true; data: { invoice: IInvoiceDetailResponse['data']; emailed: boolean } },
      { params: { id: string } }
    >({
      query: (req) => ({ url: `/invoices/${req.params.id}/remind`, method: 'POST' }),
      invalidatesTags: [tagTypes.invoices],
    }),

    voidInvoice: builder.mutation<
      IInvoiceDetailResponse,
      { params: { id: string }; body: IVoidInvoiceBody }
    >({
      query: (req) => ({ url: `/invoices/${req.params.id}/void`, method: 'POST', body: req.body }),
      invalidatesTags: [tagTypes.invoices],
    }),

    recordManualPayment: builder.mutation<
      { success: true; data: unknown },
      { params: { id: string } }
    >({
      query: (req) => ({ url: `/invoices/${req.params.id}/manual-payment`, method: 'POST' }),
      invalidatesTags: [tagTypes.invoices],
    }),
  }),
});

export const {
  useGetInvoicesQuery,
  useGetInvoiceByIdQuery,
  useGetInvoiceSummaryQuery,
  useGetNextInvoiceNumberQuery,
  useCreateInvoiceMutation,
  useIssueInvoiceMutation,
  useSendInvoiceReminderMutation,
  useVoidInvoiceMutation,
  useRecordManualPaymentMutation,
} = invoicesApi;

export default invoicesApi;

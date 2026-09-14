import { baseApi } from '../../api/baseApi';
import { tagTypes } from '../../tagTypes';
import {
  IGetInvoicesResponse,
  IInvoiceDetailResponse,
  ICreateInvoicePayload,
  IUpdateInvoicePayload,
  ISendReminderPayload,
  InvoiceStatus,
} from '@/types';

export const invoicesApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    getInvoices: builder.query<
      IGetInvoicesResponse,
      {
        page?: number;
        limit?: number;
        searchTerm?: string;
        searchParams?: string;
        status?: InvoiceStatus | 'All';
      } | void
    >({
      query: (params) => ({
        url: '/admin/invoices',
        method: 'GET',
        params: params || undefined,
      }),
      providesTags: [tagTypes.invoices],
    }),

    getInvoiceById: builder.query<IInvoiceDetailResponse, string>({
      query: (id) => ({
        url: `/admin/invoices/${id}`,
        method: 'GET',
      }),
      providesTags: [tagTypes.invoices],
    }),

    createInvoice: builder.mutation<IInvoiceDetailResponse, ICreateInvoicePayload>({
      query: (body) => ({
        url: '/admin/invoices',
        method: 'POST',
        body,
      }),
      invalidatesTags: [tagTypes.invoices],
    }),

    updateInvoice: builder.mutation<IInvoiceDetailResponse, IUpdateInvoicePayload>({
      query: ({ id, ...body }) => ({
        url: `/admin/invoices/${id}`,
        method: 'PATCH',
        body,
      }),
      invalidatesTags: [tagTypes.invoices],
    }),

    deleteInvoice: builder.mutation<{ success: boolean; message: string }, string>({
      query: (id) => ({
        url: `/admin/invoices/${id}`,
        method: 'DELETE',
      }),
      invalidatesTags: [tagTypes.invoices],
    }),

    markInvoiceAsPaid: builder.mutation<
      IInvoiceDetailResponse,
      { id: string; paidDate?: string; paymentMethod?: string }
    >({
      query: ({ id, ...body }) => ({
        url: `/admin/invoices/${id}/mark-as-paid`,
        method: 'POST',
        body,
      }),
      invalidatesTags: [tagTypes.invoices],
    }),

    sendInvoiceReminder: builder.mutation<
      { success: boolean; message: string },
      ISendReminderPayload
    >({
      query: ({ id, ...body }) => ({
        url: `/admin/invoices/${id}/send-reminder`,
        method: 'POST',
        body,
      }),
      invalidatesTags: [tagTypes.invoices],
    }),
  }),
});

export const {
  useGetInvoicesQuery,
  useGetInvoiceByIdQuery,
  useCreateInvoiceMutation,
  useUpdateInvoiceMutation,
  useDeleteInvoiceMutation,
  useMarkInvoiceAsPaidMutation,
  useSendInvoiceReminderMutation,
} = invoicesApi;

export default invoicesApi;


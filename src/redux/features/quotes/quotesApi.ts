import { baseApi } from '../../api/baseApi';
import { tagTypes } from '../../tagTypes';
import {
  IGetQuotesResponse,
  IQuoteDetailResponse,
  ICreateQuotePayload,
  IUpdateQuotePayload,
} from '@/types';

export const quotesApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    getQuotes: builder.query<IGetQuotesResponse, { page?: number; limit?: number; searchTerm?: string; status?: string } | void>({
      query: (params) => ({
        url: '/admin/quotes',
        method: 'GET',
        params: params || undefined,
      }),
      providesTags: [tagTypes.quotes],
    }),
    getQuoteById: builder.query<IQuoteDetailResponse, string | number>({
      query: (id) => `/admin/quotes/${id}`,
      providesTags: [tagTypes.quotes],
    }),
    createQuote: builder.mutation<IQuoteDetailResponse, ICreateQuotePayload>({
      query: (data) => ({
        url: '/admin/quotes',
        method: 'POST',
        body: data,
      }),
      invalidatesTags: [tagTypes.quotes],
    }),
    updateQuote: builder.mutation<IQuoteDetailResponse, { id: string | number; data: IUpdateQuotePayload }>({
      query: ({ id, data }) => ({
        url: `/admin/quotes/${id}`,
        method: 'PATCH',
        body: data,
      }),
      invalidatesTags: [tagTypes.quotes],
    }),
    sendReminderQuote: builder.mutation<{ success: boolean; message: string }, string | number>({
      query: (id) => ({
        url: `/admin/quotes/${id}/send-reminder`,
        method: 'POST',
      }),
      invalidatesTags: [tagTypes.quotes],
    }),
    deleteQuote: builder.mutation<{ success: boolean; message: string }, string | number>({
      query: (id) => ({
        url: `/admin/quotes/${id}`,
        method: 'DELETE',
      }),
      invalidatesTags: [tagTypes.quotes],
    }),
  }),
});

export const {
  useGetQuotesQuery,
  useGetQuoteByIdQuery,
  useCreateQuoteMutation,
  useUpdateQuoteMutation,
  useSendReminderQuoteMutation,
  useDeleteQuoteMutation,
} = quotesApi;

export default quotesApi;

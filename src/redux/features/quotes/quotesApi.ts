import { baseApi } from '../../api/baseApi';

export interface Quote {
  id: string | number;
  customer: string;
  pool: string;
  what: string;
  reporter: string;
  waiting: string;
  status: string;
  amount?: string;
}

export const quotesApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    getQuotes: builder.query<{ data: Quote[]; success: boolean }, void>({
      query: () => '/quotes',
      providesTags: ['Quotes' as any],
    }),
    getQuoteById: builder.query<Quote, string>({
      query: (id) => `/quotes/${id}`,
      providesTags: ['Quotes' as any],
    }),
    createQuote: builder.mutation<Quote, Partial<Quote>>({
      query: (data) => ({
        url: '/quotes',
        method: 'POST',
        body: data,
      }),
      invalidatesTags: ['Quotes' as any],
    }),
    updateQuote: builder.mutation<Quote, { id: string; data: Partial<Quote> }>({
      query: ({ id, data }) => ({
        url: `/quotes/${id}`,
        method: 'PATCH',
        body: data,
      }),
      invalidatesTags: ['Quotes' as any],
    }),
    deleteQuote: builder.mutation<{ success: boolean }, string>({
      query: (id) => ({
        url: `/quotes/${id}`,
        method: 'DELETE',
      }),
      invalidatesTags: ['Quotes' as any],
    }),
  }),
});

export const { 
  useGetQuotesQuery,
  useGetQuoteByIdQuery,
  useCreateQuoteMutation,
  useUpdateQuoteMutation,
  useDeleteQuoteMutation
} = quotesApi;

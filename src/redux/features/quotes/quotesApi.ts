import { baseApi } from '../../api/baseApi';
import { tagTypes } from '../../tagTypes';
import {
  IGetQuotesResponse,
  IGetQuotesParams,
  IQuoteDetailResponse,
  IPriceQuoteBody,
  IPriceQuoteResponse,
  ISendQuoteResponse,
  IRemindQuoteResponse,
  IReviseQuoteResponse,
  ICancelQuoteResponse,
  IIssueRepairBalanceBody,
  IIssueRepairBalanceResponse,
  ICreateQuoteBody,
  ICreateQuoteResponse,
  IShareQuoteResponse,
} from '@/types';

export const quotesApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    getQuotes: builder.query<IGetQuotesResponse, IGetQuotesParams | void>({
      query: (params) => ({ url: '/quotes', method: 'GET', params: params || undefined }),
      providesTags: [tagTypes.quotes],
    }),
    getQuoteById: builder.query<IQuoteDetailResponse, string>({
      query: (id) => ({ url: `/quotes/${id}`, method: 'GET' }),
      providesTags: [tagTypes.quotes],
    }),
    createQuote: builder.mutation<ICreateQuoteResponse, { body: ICreateQuoteBody }>({
      query: (req) => ({ url: '/quotes', method: 'POST', body: req.body }),
      invalidatesTags: [tagTypes.quotes],
    }),
    shareQuote: builder.mutation<IShareQuoteResponse, { params: { id: string } }>({
      query: (req) => ({ url: `/quotes/${req.params.id}/share`, method: 'POST' }),
    }),
    priceQuote: builder.mutation<IPriceQuoteResponse, { params: { id: string }; body: IPriceQuoteBody }>({
      query: (req) => ({ url: `/quotes/${req.params.id}/price`, method: 'PATCH', body: req.body }),
      invalidatesTags: [tagTypes.quotes],
    }),
    sendQuote: builder.mutation<ISendQuoteResponse, { params: { id: string } }>({
      query: (req) => ({ url: `/quotes/${req.params.id}/send`, method: 'POST' }),
      invalidatesTags: [tagTypes.quotes],
    }),
    remindQuote: builder.mutation<IRemindQuoteResponse, { params: { id: string } }>({
      query: (req) => ({ url: `/quotes/${req.params.id}/remind`, method: 'POST' }),
      invalidatesTags: [tagTypes.quotes],
    }),
    reviseQuote: builder.mutation<IReviseQuoteResponse, { params: { id: string } }>({
      query: (req) => ({ url: `/quotes/${req.params.id}/revise`, method: 'POST' }),
      invalidatesTags: [tagTypes.quotes],
    }),
    cancelQuote: builder.mutation<ICancelQuoteResponse, { params: { id: string }; body: { reason?: string } }>({
      query: (req) => ({ url: `/quotes/${req.params.id}/cancel`, method: 'POST', body: req.body }),
      invalidatesTags: [tagTypes.quotes],
    }),
    issueRepairBalance: builder.mutation<
      IIssueRepairBalanceResponse,
      { params: { id: string }; body: IIssueRepairBalanceBody }
    >({
      query: (req) => ({ url: `/quotes/${req.params.id}/repair-balance`, method: 'POST', body: req.body }),
      invalidatesTags: [tagTypes.quotes, tagTypes.invoices],
    }),
  }),
});

export const {
  useGetQuotesQuery,
  useGetQuoteByIdQuery,
  useCreateQuoteMutation,
  useShareQuoteMutation,
  usePriceQuoteMutation,
  useSendQuoteMutation,
  useRemindQuoteMutation,
  useReviseQuoteMutation,
  useCancelQuoteMutation,
  useIssueRepairBalanceMutation,
} = quotesApi;

export default quotesApi;

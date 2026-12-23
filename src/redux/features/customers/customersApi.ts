import { baseApi } from '../../api/baseApi';
import { tagTypes } from '../../tagTypes';
import {
  IGetCustomersResponse,
  IGetCustomersParams,
  ICustomerDetailResponse,
  ICustomerNotesResponse,
  ICreateCustomerNoteResponse,
  IGlobalSearchResponse,
  IApiResponse,
} from '@/types';
import type { TCustomerAccountStatus } from '@/types';

export const customersApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    getCustomers: builder.query<IGetCustomersResponse, IGetCustomersParams | void>({
      query: (params) => ({
        url: '/customers',
        method: 'GET',
        params: params || undefined,
      }),
      providesTags: [tagTypes.customers],
    }),
    getCustomerById: builder.query<ICustomerDetailResponse, string>({
      query: (id) => ({
        url: `/customers/${id}`,
        method: 'GET',
      }),
      providesTags: [tagTypes.customers],
    }),
    setCustomerStatus: builder.mutation<
      ICustomerDetailResponse,
      { params: { id: string }; body: { accountStatus: TCustomerAccountStatus; reason?: string } }
    >({
      query: (req) => ({ url: `/customers/${req.params.id}/status`, method: 'PATCH', body: req.body }),
      invalidatesTags: [tagTypes.customers],
    }),
    // Confirms the customer's deletion request: the account is anonymized (billing history stays).
    deleteCustomer: builder.mutation<IApiResponse<{ id: string; deletedAt: string }>, { params: { id: string } }>({
      query: (req) => ({ url: `/customers/${req.params.id}`, method: 'DELETE' }),
      invalidatesTags: [tagTypes.customers],
    }),
    // Admin / manager sets a new password (it can never read the old one); the customer is signed out.
    setCustomerPassword: builder.mutation<
      IApiResponse<{ message: string }>,
      { params: { id: string }; body: { password: string } }
    >({
      query: (req) => ({ url: `/customers/${req.params.id}/password`, method: 'POST', body: req.body }),
    }),
    getCustomerNotes: builder.query<ICustomerNotesResponse, string>({
      query: (customerId) => ({
        url: `/customers/${customerId}/notes`,
        method: 'GET',
      }),
      providesTags: [tagTypes.customers],
    }),
    createCustomerNote: builder.mutation<
      ICreateCustomerNoteResponse,
      { params: { customerId: string }; body: { text: string } }
    >({
      query: (req) => ({
        url: `/customers/${req.params.customerId}/notes`,
        method: 'POST',
        body: req.body,
      }),
      invalidatesTags: [tagTypes.customers],
    }),
    globalSearch: builder.query<IGlobalSearchResponse, string>({
      query: (q) => ({
        url: '/search',
        method: 'GET',
        params: { q },
      }),
    }),
  }),
});

export const {
  useGetCustomersQuery,
  useGetCustomerByIdQuery,
  useSetCustomerStatusMutation,
  useDeleteCustomerMutation,
  useGetCustomerNotesQuery,
  useCreateCustomerNoteMutation,
  useGlobalSearchQuery,
  useLazyGlobalSearchQuery,
  useSetCustomerPasswordMutation,
} = customersApi;

export default customersApi;

import { baseApi } from '../../api/baseApi';
import { tagTypes } from '../../tagTypes';
import {
  IGetCustomersResponse,
  ICustomerDetailResponse,
  ICreateCustomerPayload,
  IUpdateCustomerPayload,
  ISetupSchedulePayload,
  ICreateCustomerNotePayload,
} from '@/types';

export const customersApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    getCustomers: builder.query<
      IGetCustomersResponse,
      { page?: number; limit?: number; searchTerm?: string; isBlocked?: boolean } | void
    >({
      query: (params) => ({
        url: '/admin/customers',
        method: 'GET',
        params: params || undefined,
      }),
      providesTags: [tagTypes.customers],
    }),
    getCustomerById: builder.query<ICustomerDetailResponse, string | number>({
      query: (id) => ({
        url: `/admin/customers/${id}`,
        method: 'GET',
      }),
      providesTags: [tagTypes.customers],
    }),
    createCustomer: builder.mutation<ICustomerDetailResponse, ICreateCustomerPayload>({
      query: (body) => ({
        url: '/admin/customers',
        method: 'POST',
        body,
      }),
      invalidatesTags: [tagTypes.customers],
    }),
    updateCustomer: builder.mutation<ICustomerDetailResponse, IUpdateCustomerPayload>({
      query: ({ id, ...body }) => ({
        url: `/admin/customers/${id}`,
        method: 'PATCH',
        body,
      }),
      invalidatesTags: [tagTypes.customers],
    }),
    deleteCustomer: builder.mutation<{ success: boolean; message: string }, string | number>({
      query: (id) => ({
        url: `/admin/customers/${id}`,
        method: 'DELETE',
      }),
      invalidatesTags: [tagTypes.customers],
    }),
    setupCustomerSchedule: builder.mutation<ICustomerDetailResponse, ISetupSchedulePayload>({
      query: ({ customerId, ...body }) => ({
        url: `/admin/customers/${customerId}/schedule`,
        method: 'POST',
        body,
      }),
      invalidatesTags: [tagTypes.customers],
    }),
    createCustomerNote: builder.mutation<ICustomerDetailResponse, ICreateCustomerNotePayload>({
      query: ({ customerId, ...body }) => ({
        url: `/admin/customers/${customerId}/notes`,
        method: 'POST',
        body,
      }),
      invalidatesTags: [tagTypes.customers],
    }),
  }),
});

export const {
  useGetCustomersQuery,
  useGetCustomerByIdQuery,
  useCreateCustomerMutation,
  useUpdateCustomerMutation,
  useDeleteCustomerMutation,
  useSetupCustomerScheduleMutation,
  useCreateCustomerNoteMutation,
} = customersApi;

export default customersApi;


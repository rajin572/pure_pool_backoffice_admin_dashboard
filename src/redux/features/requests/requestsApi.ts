import { baseApi } from '../../api/baseApi';
import { IRequestData, IRequestsResponse } from '@/types/requests.type';

export const requestsApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    getRequests: builder.query<IRequestsResponse, void>({
      query: () => '/requests',
      providesTags: ['Requests' as any],
    }),
    getRequestById: builder.query<IRequestData, string>({
      query: (id) => `/requests/${id}`,
      providesTags: ['Requests' as any],
    }),
    createRequest: builder.mutation<IRequestData, Partial<IRequestData>>({
      query: (data) => ({
        url: '/requests',
        method: 'POST',
        body: data,
      }),
      invalidatesTags: ['Requests' as any],
    }),
    updateRequest: builder.mutation<IRequestData, { id: string; data: Partial<IRequestData> }>({
      query: ({ id, data }) => ({
        url: `/requests/${id}`,
        method: 'PATCH',
        body: data,
      }),
      invalidatesTags: ['Requests' as any],
    }),
    deleteRequest: builder.mutation<{ success: boolean }, string>({
      query: (id) => ({
        url: `/requests/${id}`,
        method: 'DELETE',
      }),
      invalidatesTags: ['Requests' as any],
    }),
  }),
});

export const { 
  useGetRequestsQuery,
  useGetRequestByIdQuery,
  useCreateRequestMutation,
  useUpdateRequestMutation,
  useDeleteRequestMutation
} = requestsApi;

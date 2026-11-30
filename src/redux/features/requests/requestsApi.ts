import { baseApi } from '../../api/baseApi';
import { tagTypes } from '../../tagTypes';
import {
  IGetRequestsResponse,
  IGetRequestsParams,
  IGetRequestDetailResponse,
  IAssignRequestBody,
  IAssignRequestResponse,
  IUnassignRequestBody,
  IUnassignRequestResponse,
  IUpdateRequestStatusBody,
  IUpdateRequestStatusResponse,
  ICreateRequestBody,
  ICreateRequestResponse,
} from '@/types';

export const requestsApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    getRequests: builder.query<IGetRequestsResponse, IGetRequestsParams | void>({
      query: (params) => ({ url: '/service-requests', method: 'GET', params: params || undefined }),
      providesTags: [tagTypes.requests],
    }),

    getRequestById: builder.query<IGetRequestDetailResponse, string>({
      query: (id) => ({ url: `/service-requests/${id}`, method: 'GET' }),
      providesTags: [tagTypes.requests],
    }),

    // An URGENT/EMERGENCY request also opens an incident, hence the incidents tag.
    createRequest: builder.mutation<ICreateRequestResponse, { body: ICreateRequestBody }>({
      query: (req) => ({ url: '/service-requests', method: 'POST', body: req.body }),
      invalidatesTags: [tagTypes.requests, tagTypes.incidents, tagTypes.dashboard],
    }),

    assignRequest: builder.mutation<IAssignRequestResponse, { params: { id: string }; body: IAssignRequestBody }>({
      query: (req) => ({ url: `/service-requests/${req.params.id}/assign`, method: 'POST', body: req.body }),
      invalidatesTags: [tagTypes.requests, tagTypes.visits],
    }),

    unassignRequest: builder.mutation<IUnassignRequestResponse, { params: { id: string }; body?: IUnassignRequestBody }>({
      query: (req) => ({ url: `/service-requests/${req.params.id}/unassign`, method: 'POST', body: req.body || {} }),
      invalidatesTags: [tagTypes.requests, tagTypes.visits],
    }),

    updateRequestStatus: builder.mutation<IUpdateRequestStatusResponse, { params: { id: string }; body: IUpdateRequestStatusBody }>({
      query: (req) => ({ url: `/service-requests/${req.params.id}/status`, method: 'PATCH', body: req.body }),
      invalidatesTags: [tagTypes.requests, tagTypes.visits],
    }),
  }),
});

export const {
  useGetRequestsQuery,
  useGetRequestByIdQuery,
  useCreateRequestMutation,
  useAssignRequestMutation,
  useUnassignRequestMutation,
  useUpdateRequestStatusMutation,
} = requestsApi;

export default requestsApi;

import { baseApi } from '../../api/baseApi';
import { tagTypes } from '../../tagTypes';
import {
  IGetVisitReportsResponse,
  IVisitReportDetailResponse,
  ICreateVisitReportPayload,
  IUpdateVisitReportPayload,
  ISendBackVisitReportPayload,
  VisitReportStatus,
} from '@/types';

export const visitReportsApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    getVisitReports: builder.query<
      IGetVisitReportsResponse,
      {
        page?: number;
        limit?: number;
        searchTerm?: string;
        searchParams?: string;
        status?: VisitReportStatus;
      } | void
    >({
      query: (params) => ({
        url: '/admin/visit-reports',
        method: 'GET',
        params: params || undefined,
      }),
      providesTags: [tagTypes.visitReports],
    }),

    getVisitReportById: builder.query<IVisitReportDetailResponse, string | number>({
      query: (id) => ({
        url: `/admin/visit-reports/${id}`,
        method: 'GET',
      }),
      providesTags: [tagTypes.visitReports],
    }),

    createVisitReport: builder.mutation<IVisitReportDetailResponse, ICreateVisitReportPayload>({
      query: (body) => ({
        url: '/admin/visit-reports',
        method: 'POST',
        body,
      }),
      invalidatesTags: [tagTypes.visitReports],
    }),

    updateVisitReport: builder.mutation<IVisitReportDetailResponse, IUpdateVisitReportPayload>({
      query: ({ id, ...body }) => ({
        url: `/admin/visit-reports/${id}`,
        method: 'PATCH',
        body,
      }),
      invalidatesTags: [tagTypes.visitReports],
    }),

    approveVisitReport: builder.mutation<
      IVisitReportDetailResponse,
      { id: string | number; note?: string }
    >({
      query: ({ id, note }) => ({
        url: `/admin/visit-reports/${id}/approve`,
        method: 'POST',
        body: { note },
      }),
      invalidatesTags: [tagTypes.visitReports],
    }),

    sendBackVisitReport: builder.mutation<IVisitReportDetailResponse, ISendBackVisitReportPayload>({
      query: ({ id, ...body }) => ({
        url: `/admin/visit-reports/${id}/send-back`,
        method: 'POST',
        body,
      }),
      invalidatesTags: [tagTypes.visitReports],
    }),

    deleteVisitReport: builder.mutation<{ success: boolean; message: string }, string | number>({
      query: (id) => ({
        url: `/admin/visit-reports/${id}`,
        method: 'DELETE',
      }),
      invalidatesTags: [tagTypes.visitReports],
    }),
  }),
});

export const {
  useGetVisitReportsQuery,
  useGetVisitReportByIdQuery,
  useCreateVisitReportMutation,
  useUpdateVisitReportMutation,
  useApproveVisitReportMutation,
  useSendBackVisitReportMutation,
  useDeleteVisitReportMutation,
} = visitReportsApi;

export default visitReportsApi;


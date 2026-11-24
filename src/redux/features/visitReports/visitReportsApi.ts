import { baseApi } from '../../api/baseApi';
import { tagTypes } from '../../tagTypes';
import {
  IGetVisitReportsResponse,
  IGetVisitReportsParams,
  IVisitReportDetailResponse,
  IReviewVisitReportBody,
  IReviewVisitReportResponse,
  IOfficeCreateReportBody,
  IOfficeCreateReportResponse,
} from '@/types';

export const visitReportsApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    getVisitReports: builder.query<IGetVisitReportsResponse, IGetVisitReportsParams | void>({
      query: (params) => ({ url: '/visit-reports', method: 'GET', params: params || undefined }),
      providesTags: [tagTypes.visitReports],
    }),

    getVisitReportById: builder.query<IVisitReportDetailResponse, string>({
      query: (id) => ({ url: `/visit-reports/${id}`, method: 'GET' }),
      providesTags: [tagTypes.visitReports],
    }),

    reviewVisitReport: builder.mutation<IReviewVisitReportResponse, { params: { id: string }; body: IReviewVisitReportBody }>({
      query: (req) => ({ url: `/visit-reports/${req.params.id}/review`, method: 'POST', body: req.body }),
      invalidatesTags: [tagTypes.visitReports, tagTypes.visits],
    }),

    officeCreateReport: builder.mutation<IOfficeCreateReportResponse, { body: IOfficeCreateReportBody }>({
      query: (req) => ({ url: '/visit-reports', method: 'POST', body: req.body }),
      invalidatesTags: [tagTypes.visitReports, tagTypes.visits],
    }),
  }),
});

export const {
  useGetVisitReportsQuery,
  useGetVisitReportByIdQuery,
  useReviewVisitReportMutation,
  useOfficeCreateReportMutation,
} = visitReportsApi;

export default visitReportsApi;

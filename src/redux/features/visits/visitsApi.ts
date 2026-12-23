import { baseApi } from '../../api/baseApi';
import { tagTypes } from '../../tagTypes';
import {
  IGetVisitsResponse,
  IGetVisitsParams,
  IGetVisitDetailsResponse,
  ICreateVisitPayload,
  ICreateVisitResponse,
  IAssignVisitBody,
  IRescheduleVisitBody,
  IRescheduleVisitResponse,
  IVisitStatusBody,
  IBulkAssignBody,
  IBulkAssignResponse,
  IGetTechnicianSuggestionsResponse,
  IGetScheduleBoardResponse,
  IGetScheduleCalendarResponse,
  IGetSchedulesResponse,
  ICreateScheduleBody,
  ICreateScheduleResponse,
  IGenerateScheduleBody,
  IGenerateScheduleResponse,
  IVisit,
  IRecordExtraVisitAllowanceResponse,
  IReplanVisitBody,
} from '@/types';

export const visitsApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    getVisits: builder.query<IGetVisitsResponse, IGetVisitsParams | void>({
      query: (params) => ({ url: '/visits', method: 'GET', params: params || undefined }),
      providesTags: [tagTypes.visits],
    }),

    getVisitById: builder.query<IGetVisitDetailsResponse, string>({
      query: (id) => ({ url: `/visits/${id}`, method: 'GET' }),
      providesTags: [tagTypes.visits],
    }),

    createVisit: builder.mutation<ICreateVisitResponse, { body: ICreateVisitPayload }>({
      query: (req) => ({ url: '/visits', method: 'POST', body: req.body }),
      invalidatesTags: [tagTypes.visits],
    }),

    assignVisit: builder.mutation<{ success: true; data: IVisit }, { params: { id: string }; body: IAssignVisitBody }>({
      query: (req) => ({ url: `/visits/${req.params.id}/assign`, method: 'POST', body: req.body }),
      invalidatesTags: [tagTypes.visits],
    }),

    rescheduleVisit: builder.mutation<IRescheduleVisitResponse, { params: { id: string }; body: IRescheduleVisitBody }>({
      query: (req) => ({ url: `/visits/${req.params.id}/reschedule`, method: 'PATCH', body: req.body }),
      invalidatesTags: [tagTypes.visits],
    }),

    replanVisit: builder.mutation<{ success: true; data: IVisit }, { params: { id: string }; body: IReplanVisitBody }>({
      query: (req) => ({ url: `/visits/${req.params.id}/replan`, method: 'POST', body: req.body }),
      invalidatesTags: [tagTypes.visits],
    }),

    restoreVisit: builder.mutation<{ success: true; data: IVisit }, { params: { id: string } }>({
      query: (req) => ({ url: `/visits/${req.params.id}/restore`, method: 'POST' }),
      invalidatesTags: [tagTypes.visits],
    }),

    updateVisitStatus: builder.mutation<{ success: true; data: IVisit }, { params: { id: string }; body: IVisitStatusBody }>({
      query: (req) => ({ url: `/visits/${req.params.id}/status`, method: 'PATCH', body: req.body }),
      invalidatesTags: [tagTypes.visits],
    }),

    /** Office action: count a completed extra visit against the pool's free allowance (or queue a pending charge). */
    recordExtraVisitAllowance: builder.mutation<IRecordExtraVisitAllowanceResponse, { params: { id: string } }>({
      query: (req) => ({ url: `/visits/${req.params.id}/complimentary-entitlement`, method: 'POST' }),
      invalidatesTags: [tagTypes.visits, tagTypes.pools, tagTypes.pendingCharges],
    }),

    bulkAssignVisits: builder.mutation<IBulkAssignResponse, { body: IBulkAssignBody }>({
      query: (req) => ({ url: '/visits/auto-assign', method: 'POST', body: req.body }),
      invalidatesTags: [tagTypes.visits],
    }),

    getTechnicianSuggestions: builder.query<
      IGetTechnicianSuggestionsResponse,
      { visitId: string } | { poolId: string; scheduledAt: string; durationMinutes?: number; emergency?: boolean }
    >({
      query: (params) => ({ url: '/visits/technician-suggestions', method: 'GET', params }),
    }),

    getScheduleBoard: builder.query<IGetScheduleBoardResponse, { date?: string; search?: string } | void>({
      query: (params) => ({ url: '/schedule/board', method: 'GET', params: params || undefined }),
      providesTags: [tagTypes.visits],
    }),

    getScheduleCalendar: builder.query<IGetScheduleCalendarResponse, { from?: string; to?: string; technicianId?: string } | void>({
      query: (params) => ({ url: '/schedule/calendar', method: 'GET', params: params || undefined }),
      providesTags: [tagTypes.visits],
    }),

    getSchedules: builder.query<IGetSchedulesResponse, { poolId?: string; active?: boolean } | void>({
      query: (params) => ({ url: '/schedules', method: 'GET', params: params || undefined }),
      providesTags: [tagTypes.schedules],
    }),

    createSchedule: builder.mutation<ICreateScheduleResponse, { body: ICreateScheduleBody }>({
      query: (req) => ({ url: '/schedules', method: 'POST', body: req.body }),
      invalidatesTags: [tagTypes.schedules, tagTypes.visits],
    }),

    generateSchedule: builder.mutation<IGenerateScheduleResponse, { params: { id: string }; body?: IGenerateScheduleBody }>({
      query: (req) => ({ url: `/schedules/${req.params.id}/generate`, method: 'POST', body: req.body || {} }),
      invalidatesTags: [tagTypes.visits],
    }),
  }),
});

export const {
  useGetVisitsQuery,
  useGetVisitByIdQuery,
  useCreateVisitMutation,
  useAssignVisitMutation,
  useRescheduleVisitMutation,
  useRestoreVisitMutation,
  useUpdateVisitStatusMutation,
  useRecordExtraVisitAllowanceMutation,
  useBulkAssignVisitsMutation,
  useGetTechnicianSuggestionsQuery,
  useGetScheduleBoardQuery,
  useGetScheduleCalendarQuery,
  useGetSchedulesQuery,
  useCreateScheduleMutation,
  useGenerateScheduleMutation,
  useReplanVisitMutation,
} = visitsApi;

export default visitsApi;

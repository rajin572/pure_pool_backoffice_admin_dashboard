import { baseApi } from '../../api/baseApi';
import { IGetSchedulesResponse, IScheduleItem } from '@/types';
import { tagTypes } from '../../tagTypes';

export const scheduleApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    getSchedules: builder.query<IGetSchedulesResponse, { page?: number; limit?: number; searchTerm?: string }>({
      query: (params) => ({
        url: '/admin/schedules',
        method: 'GET',
        params,
      }),
      providesTags: [tagTypes.schedules],
    }),
    getScheduleById: builder.query<{ data: IScheduleItem; success: boolean }, string>({
      query: (id) => `/admin/schedules/${id}`,
      providesTags: [tagTypes.schedules],
    }),
    createSchedule: builder.mutation<{ success: boolean; data: IScheduleItem }, Partial<IScheduleItem>>({
      query: (data) => ({
        url: '/admin/schedules',
        method: 'POST',
        body: data,
      }),
      invalidatesTags: [tagTypes.schedules],
    }),
    updateSchedule: builder.mutation<{ success: boolean; data: IScheduleItem }, { id: string; data: Partial<IScheduleItem> }>({
      query: ({ id, data }) => ({
        url: `/admin/schedules/${id}`,
        method: 'PATCH',
        body: data,
      }),
      invalidatesTags: [tagTypes.schedules],
    }),
    deleteSchedule: builder.mutation<{ success: boolean }, string>({
      query: (id) => ({
        url: `/admin/schedules/${id}`,
        method: 'DELETE',
      }),
      invalidatesTags: [tagTypes.schedules],
    }),
  }),
});

export const {
  useGetSchedulesQuery,
  useGetScheduleByIdQuery,
  useCreateScheduleMutation,
  useUpdateScheduleMutation,
  useDeleteScheduleMutation
} = scheduleApi;

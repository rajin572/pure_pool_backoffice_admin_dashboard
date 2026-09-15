import { baseApi } from '../../api/baseApi';
import { tagTypes } from '../../tagTypes';
import {
  IGetStaffListResponse,
  IStaffDetailResponse,
  ICreateStaffPayload,
  IUpdateStaffPayload,
} from '@/types';

export const staffApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    getStaffList: builder.query<
      IGetStaffListResponse,
      {
        page?: number;
        limit?: number;
        searchTerm?: string;
        searchParams?: string;
        role?: string;
      } | void
    >({
      query: (params) => ({
        url: '/admin/staff',
        method: 'GET',
        params: params || undefined,
      }),
      providesTags: [tagTypes.staff],
    }),

    getStaffById: builder.query<IStaffDetailResponse, string>({
      query: (id) => ({
        url: `/admin/staff/${id}`,
        method: 'GET',
      }),
      providesTags: [tagTypes.staff],
    }),

    createStaff: builder.mutation<IStaffDetailResponse, ICreateStaffPayload>({
      query: (body) => ({
        url: '/admin/staff',
        method: 'POST',
        body,
      }),
      invalidatesTags: [tagTypes.staff],
    }),

    updateStaff: builder.mutation<IStaffDetailResponse, IUpdateStaffPayload>({
      query: ({ id, ...body }) => ({
        url: `/admin/staff/${id}`,
        method: 'PATCH',
        body,
      }),
      invalidatesTags: [tagTypes.staff],
    }),

    deleteStaff: builder.mutation<{ success: boolean; message: string }, string>({
      query: (id) => ({
        url: `/admin/staff/${id}`,
        method: 'DELETE',
      }),
      invalidatesTags: [tagTypes.staff],
    }),
  }),
});

export const {
  useGetStaffListQuery,
  useGetStaffByIdQuery,
  useCreateStaffMutation,
  useUpdateStaffMutation,
  useDeleteStaffMutation,
} = staffApi;

export default staffApi;


import { baseApi } from '../../api/baseApi';
import { tagTypes } from '../../tagTypes';
import {
  IGetStaffListResponse,
  IInviteStaffResponse,
  IInviteStaffPayload,
  IUpdateStaffResponse,
  IUpdateStaffBody,
} from '@/types';

export const staffApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    getStaffList: builder.query<IGetStaffListResponse, void>({
      query: () => ({ url: '/staff', method: 'GET' }),
      providesTags: [tagTypes.staff],
    }),

    inviteStaff: builder.mutation<IInviteStaffResponse, { body: IInviteStaffPayload }>({
      query: (req) => ({ url: '/staff/invite', method: 'POST', body: req.body }),
      invalidatesTags: [tagTypes.staff],
    }),

    updateStaff: builder.mutation<
      IUpdateStaffResponse,
      { params: { id: string }; body: IUpdateStaffBody }
    >({
      query: (req) => ({ url: `/staff/${req.params.id}`, method: 'PATCH', body: req.body }),
      invalidatesTags: [tagTypes.staff],
    }),
  }),
});

export const { useGetStaffListQuery, useInviteStaffMutation, useUpdateStaffMutation } = staffApi;

export default staffApi;

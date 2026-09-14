import {
  IGetTechnicianListResponse,
  IGetTechnicianDetailsResponse,
  ITechnicianActionResponse,
  ICreateTechnicianPayload,
  IUpdateTechnicianPayload,
  IMarkUnavailablePayload,
} from '@/types';
import { baseApi } from '../../api/baseApi';
import { tagTypes } from '../../tagTypes';

export interface GetTechniciansArgs {
  page?: number;
  limit?: number;
  searchTerm?: string;
  area?: string;
  isWorkingToday?: boolean;
}

const techniciansApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    getTechnicians: builder.query<IGetTechnicianListResponse, GetTechniciansArgs | void>({
      query: (args) => ({
        url: '/admin/technicians',
        method: 'GET',
        params: {
          page: args?.page,
          limit: args?.limit,
          searchTerm: args?.searchTerm,
          area: args?.area,
          isWorkingToday: args?.isWorkingToday,
        },
      }),
      providesTags: [tagTypes.technicians],
    }),

    getTechnicianById: builder.query<IGetTechnicianDetailsResponse, string | number>({
      query: (id) => ({
        url: `/admin/technicians/${id}`,
        method: 'GET',
      }),
      providesTags: [tagTypes.technicians],
    }),

    createTechnician: builder.mutation<ITechnicianActionResponse, { body: ICreateTechnicianPayload }>({
      query: (req) => ({
        url: '/admin/technicians',
        method: 'POST',
        body: req.body,
      }),
      invalidatesTags: [tagTypes.technicians],
    }),

    updateTechnician: builder.mutation<
      ITechnicianActionResponse,
      { id: string | number; body: IUpdateTechnicianPayload }
    >({
      query: (req) => ({
        url: `/admin/technicians/${req.id}`,
        method: 'PATCH',
        body: req.body,
      }),
      invalidatesTags: [tagTypes.technicians],
    }),

    markTechnicianUnavailable: builder.mutation<
      ITechnicianActionResponse,
      { id: string | number; body: IMarkUnavailablePayload }
    >({
      query: (req) => ({
        url: `/admin/technicians/${req.id}/unavailable`,
        method: 'POST',
        body: req.body,
      }),
      invalidatesTags: [tagTypes.technicians],
    }),

    markTechnicianAvailable: builder.mutation<ITechnicianActionResponse, { id: string | number }>({
      query: (req) => ({
        url: `/admin/technicians/${req.id}/available`,
        method: 'POST',
      }),
      invalidatesTags: [tagTypes.technicians],
    }),

    deleteTechnician: builder.mutation<ITechnicianActionResponse, { id: string | number }>({
      query: (req) => ({
        url: `/admin/technicians/${req.id}`,
        method: 'DELETE',
      }),
      invalidatesTags: [tagTypes.technicians],
    }),
  }),
});

export const {
  useGetTechniciansQuery,
  useGetTechnicianByIdQuery,
  useCreateTechnicianMutation,
  useUpdateTechnicianMutation,
  useMarkTechnicianUnavailableMutation,
  useMarkTechnicianAvailableMutation,
  useDeleteTechnicianMutation,
} = techniciansApi;

export default techniciansApi;

import {
  IGetTechnicianProfilesResponse,
  IGetTechniciansParams,
  IGetTechnicianDetailsResponse,
  ICreateTechnicianResponse,
  ICreateTechnicianPayload,
  IUpdateTechnicianResponse,
  IUpdateTechnicianPayload,
  IAvailabilityImpactResponse,
  ISetUnavailabilityPayload,
  ITechnicianActionResponse,
  IRemoveTechnicianPayload,
} from '@/types';
import { baseApi } from '../../api/baseApi';
import { tagTypes } from '../../tagTypes';

const techniciansApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    getTechnicians: builder.query<IGetTechnicianProfilesResponse, IGetTechniciansParams | void>({
      query: (params) => ({ url: '/technicians', method: 'GET', params: params || undefined }),
      providesTags: [tagTypes.technicians],
    }),

    getTechnicianById: builder.query<IGetTechnicianDetailsResponse, string>({
      query: (id) => ({ url: `/technicians/${id}`, method: 'GET' }),
      providesTags: [tagTypes.technicians],
    }),

    createTechnician: builder.mutation<ICreateTechnicianResponse, { body: ICreateTechnicianPayload }>({
      query: (req) => ({ url: '/technicians', method: 'POST', body: req.body }),
      invalidatesTags: [tagTypes.technicians],
    }),

    updateTechnician: builder.mutation<
      IUpdateTechnicianResponse,
      { params: { id: string }; body: IUpdateTechnicianPayload }
    >({
      query: (req) => ({ url: `/technicians/${req.params.id}`, method: 'PATCH', body: req.body }),
      invalidatesTags: [tagTypes.technicians],
    }),

    getAvailabilityImpact: builder.query<
      IAvailabilityImpactResponse,
      { id: string; from?: string; to?: string }
    >({
      query: ({ id, ...params }) => ({
        url: `/technicians/${id}/availability-impact`,
        method: 'GET',
        params,
      }),
    }),

    markTechnicianUnavailable: builder.mutation<
      ITechnicianActionResponse,
      { params: { id: string }; body: ISetUnavailabilityPayload }
    >({
      query: (req) => ({
        url: `/technicians/${req.params.id}/unavailability`,
        method: 'POST',
        body: req.body,
      }),
      invalidatesTags: [tagTypes.technicians],
    }),

    markTechnicianAvailable: builder.mutation<ITechnicianActionResponse, { params: { id: string } }>({
      query: (req) => ({ url: `/technicians/${req.params.id}/unavailability`, method: 'DELETE' }),
      invalidatesTags: [tagTypes.technicians],
    }),

    removeTechnician: builder.mutation<
      ITechnicianActionResponse,
      { params: { id: string }; body: IRemoveTechnicianPayload }
    >({
      query: (req) => ({ url: `/technicians/${req.params.id}/remove`, method: 'POST', body: req.body }),
      invalidatesTags: [tagTypes.technicians],
    }),
  }),
});

export const {
  useGetTechniciansQuery,
  useGetTechnicianByIdQuery,
  useCreateTechnicianMutation,
  useUpdateTechnicianMutation,
  useGetAvailabilityImpactQuery,
  useLazyGetAvailabilityImpactQuery,
  useMarkTechnicianUnavailableMutation,
  useMarkTechnicianAvailableMutation,
  useRemoveTechnicianMutation,
} = techniciansApi;

export default techniciansApi;

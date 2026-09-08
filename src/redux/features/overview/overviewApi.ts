import {
  IGetOverviewResponse,
  IGetTechniciansResponse,
  IAssignJobPayload,
  IAssignJobResponse,
} from "@/types";
import { baseApi } from "../../api/baseApi";
import { tagTypes } from "../../tagTypes";

const overviewApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    getOverviewStats: builder.query<IGetOverviewResponse, void>({
      query: () => ({
        url: "/admin/overview",
        method: "GET",
      }),
      providesTags: [tagTypes.overview],
    }),
    getAvailableTechnicians: builder.query<IGetTechniciansResponse, void>({
      query: () => ({
        url: "/admin/technicians/available",
        method: "GET",
      }),
      providesTags: [tagTypes.adminTeam], // Assuming adminTeam relates to technicians
    }),
    assignJob: builder.mutation<IAssignJobResponse, IAssignJobPayload>({
      query: (payload) => ({
        url: "/admin/jobs/assign",
        method: "POST",
        body: payload,
      }),
      invalidatesTags: [tagTypes.overview, tagTypes.adminTeam],
    }),
  }),
});

export const {
  useGetOverviewStatsQuery,
  useGetAvailableTechniciansQuery,
  useAssignJobMutation,
} = overviewApi;
export default overviewApi;

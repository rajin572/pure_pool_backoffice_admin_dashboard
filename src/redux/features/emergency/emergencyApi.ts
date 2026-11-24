import { baseApi } from "@/redux/api/baseApi";
import { tagTypes } from "@/redux/tagTypes";
import {
  IGetIncidentsResponse,
  IGetIncidentsParams,
  IGetIncidentDetailResponse,
  IDispatchIncidentBody,
  IDispatchIncidentResponse,
  IUpdateIncidentBody,
  IUpdateIncidentResponse,
} from "@/types";

// Admin nav calls the screen "Emergency"; the backend's resource is "Incident" (`/incidents`).
export const emergencyApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    getIncidents: builder.query<IGetIncidentsResponse, IGetIncidentsParams | void>({
      query: (params) => ({ url: "/incidents", method: "GET", params: params || undefined }),
      providesTags: [tagTypes.incidents],
    }),

    getIncidentById: builder.query<IGetIncidentDetailResponse, string>({
      query: (id) => ({ url: `/incidents/${id}`, method: "GET" }),
      providesTags: [tagTypes.incidents],
    }),

    dispatchIncident: builder.mutation<IDispatchIncidentResponse, { params: { id: string }; body: IDispatchIncidentBody }>({
      query: (req) => ({ url: `/incidents/${req.params.id}/dispatch`, method: "POST", body: req.body }),
      invalidatesTags: [tagTypes.incidents, tagTypes.visits, tagTypes.requests],
    }),

    updateIncident: builder.mutation<IUpdateIncidentResponse, { params: { id: string }; body: IUpdateIncidentBody }>({
      query: (req) => ({ url: `/incidents/${req.params.id}`, method: "PATCH", body: req.body }),
      invalidatesTags: [tagTypes.incidents],
    }),
  }),
});

export const {
  useGetIncidentsQuery,
  useGetIncidentByIdQuery,
  useDispatchIncidentMutation,
  useUpdateIncidentMutation,
} = emergencyApi;

export default emergencyApi;

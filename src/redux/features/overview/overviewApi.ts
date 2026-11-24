import { IGetOverviewResponse, IGetNavigationCountsResponse } from "@/types";
import { baseApi } from "../../api/baseApi";
import { tagTypes } from "../../tagTypes";

const overviewApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    getOverviewStats: builder.query<IGetOverviewResponse, void>({
      query: () => ({ url: "/dashboard/overview", method: "GET" }),
      providesTags: [tagTypes.overview],
    }),

    getNavigationCounts: builder.query<IGetNavigationCountsResponse, void>({
      query: () => ({ url: "/dashboard/navigation-counts", method: "GET" }),
      providesTags: [tagTypes.overview],
    }),
  }),
});

export const { useGetOverviewStatsQuery, useGetNavigationCountsQuery } = overviewApi;
export default overviewApi;

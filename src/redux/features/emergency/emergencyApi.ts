import { baseApi } from "@/redux/api/baseApi";
import { Problem, GetProblemsParams } from "@/types/emergency.type";

export const emergencyApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    getProblems: builder.query<Problem[], GetProblemsParams | void>({
      query: (params) => ({
        url: "/problems",
        method: "GET",
        params: params || undefined,
      }),
      providesTags: ["Problems" as any],
    }),
    getProblemById: builder.query<Problem, string>({
      query: (id) => ({
        url: `/problems/${id}`,
        method: "GET",
      }),
      providesTags: ["Problems" as any],
    }),
    createProblem: builder.mutation<Problem, Partial<Problem>>({
      query: (data) => ({
        url: "/problems",
        method: "POST",
        body: data,
      }),
      invalidatesTags: ["Problems" as any],
    }),
    updateProblem: builder.mutation<Problem, { id: string | number; data: Partial<Problem> }>({
      query: ({ id, data }) => ({
        url: `/problems/${id}`,
        method: "PATCH",
        body: data,
      }),
      invalidatesTags: ["Problems" as any],
    }),
    deleteProblem: builder.mutation<{ success: boolean }, string | number>({
      query: (id) => ({
        url: `/problems/${id}`,
        method: "DELETE",
      }),
      invalidatesTags: ["Problems" as any],
    }),
  }),
});

export const {
  useGetProblemsQuery,
  useGetProblemByIdQuery,
  useCreateProblemMutation,
  useUpdateProblemMutation,
  useDeleteProblemMutation,
} = emergencyApi;

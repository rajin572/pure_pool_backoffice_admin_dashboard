import { baseApi } from '../../api/baseApi';
import { tagTypes } from '../../tagTypes';
import {
  IGetContractsResponse,
  IContractDetailResponse,
  ICreateContractPayload,
  IUpdateContractPayload,
  ContractStatus,
} from '@/types';

export const contractsApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    getContracts: builder.query<
      IGetContractsResponse,
      {
        page?: number;
        limit?: number;
        searchTerm?: string;
        searchParams?: string;
        status?: ContractStatus | 'All';
      } | void
    >({
      query: (params) => ({
        url: '/admin/contracts',
        method: 'GET',
        params: params || undefined,
      }),
      providesTags: [tagTypes.contracts],
    }),

    getContractById: builder.query<IContractDetailResponse, string>({
      query: (id) => ({
        url: `/admin/contracts/${id}`,
        method: 'GET',
      }),
      providesTags: [tagTypes.contracts],
    }),

    createContract: builder.mutation<IContractDetailResponse, ICreateContractPayload>({
      query: (body) => ({
        url: '/admin/contracts',
        method: 'POST',
        body,
      }),
      invalidatesTags: [tagTypes.contracts],
    }),

    updateContract: builder.mutation<IContractDetailResponse, IUpdateContractPayload>({
      query: ({ id, ...body }) => ({
        url: `/admin/contracts/${id}`,
        method: 'PATCH',
        body,
      }),
      invalidatesTags: [tagTypes.contracts],
    }),

    deleteContract: builder.mutation<{ success: boolean; message: string }, string>({
      query: (id) => ({
        url: `/admin/contracts/${id}`,
        method: 'DELETE',
      }),
      invalidatesTags: [tagTypes.contracts],
    }),
  }),
});

export const {
  useGetContractsQuery,
  useGetContractByIdQuery,
  useCreateContractMutation,
  useUpdateContractMutation,
  useDeleteContractMutation,
} = contractsApi;

export default contractsApi;


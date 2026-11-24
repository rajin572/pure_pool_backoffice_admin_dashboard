import { baseApi } from '../../api/baseApi';
import { tagTypes } from '../../tagTypes';
import {
  IGetContractsResponse,
  IGetContractsParams,
  IContractDetailResponse,
  ICreateContractPayload,
  ICreateContractResponse,
  IUpdateContractBody,
  IUpdateContractResponse,
  ICreateRenewalPayload,
  ICreateRenewalResponse,
} from '@/types';

export const contractsApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    getContracts: builder.query<IGetContractsResponse, IGetContractsParams | void>({
      query: (params) => ({ url: '/contracts', method: 'GET', params: params || undefined }),
      providesTags: [tagTypes.contracts],
    }),

    getContractById: builder.query<IContractDetailResponse, string>({
      query: (id) => ({ url: `/contracts/${id}`, method: 'GET' }),
      providesTags: [tagTypes.contracts],
    }),

    createContract: builder.mutation<ICreateContractResponse, { body: ICreateContractPayload }>({
      query: (req) => ({ url: '/contracts', method: 'POST', body: req.body }),
      invalidatesTags: [tagTypes.contracts],
    }),

    updateContract: builder.mutation<
      IUpdateContractResponse,
      { params: { id: string }; body: IUpdateContractBody }
    >({
      query: (req) => ({ url: `/contracts/${req.params.id}`, method: 'PATCH', body: req.body }),
      invalidatesTags: [tagTypes.contracts],
    }),

    createRenewal: builder.mutation<ICreateRenewalResponse, { body: ICreateRenewalPayload }>({
      query: (req) => ({ url: '/contracts/renewals', method: 'POST', body: req.body }),
      invalidatesTags: [tagTypes.contracts],
    }),
  }),
});

export const {
  useGetContractsQuery,
  useGetContractByIdQuery,
  useCreateContractMutation,
  useUpdateContractMutation,
  useCreateRenewalMutation,
} = contractsApi;

export default contractsApi;

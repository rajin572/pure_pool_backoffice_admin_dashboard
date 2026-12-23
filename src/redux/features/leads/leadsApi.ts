import { baseApi } from '../../api/baseApi';
import { tagTypes } from '../../tagTypes';
import { ICreateLeadBody, IGetLeadsParams, IGetLeadsResponse, IUpdateLeadBody, IUpdateLeadResponse } from '@/types';

export const leadsApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    getLeads: builder.query<IGetLeadsResponse, IGetLeadsParams | void>({
      query: (params) => ({ url: '/leads', method: 'GET', params: params || undefined }),
      providesTags: [tagTypes.leads],
    }),
    createLead: builder.mutation<IUpdateLeadResponse, { body: ICreateLeadBody }>({
      query: (req) => ({ url: '/leads', method: 'POST', body: req.body }),
      invalidatesTags: [tagTypes.leads],
    }),
    updateLead: builder.mutation<IUpdateLeadResponse, { params: { id: string }; body: IUpdateLeadBody }>({
      query: (req) => ({ url: `/leads/${req.params.id}`, method: 'PATCH', body: req.body }),
      invalidatesTags: [tagTypes.leads],
    }),
  }),
});

export const { useGetLeadsQuery, useCreateLeadMutation, useUpdateLeadMutation } = leadsApi;

export default leadsApi;

import { baseApi } from '../../api/baseApi';
import { tagTypes } from '../../tagTypes';
import {
  IGetSettingsResponse,
  IUpdateSettingBody,
  IUpdateSettingResponse,
  IGetAuditLogsResponse,
  IGetAuditLogsParams,
} from '@/types';

export const administrationApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    getSettings: builder.query<IGetSettingsResponse, void>({
      query: () => ({ url: '/settings', method: 'GET' }),
      providesTags: [tagTypes.settings],
    }),

    updateSetting: builder.mutation<IUpdateSettingResponse, { params: { key: string }; body: IUpdateSettingBody }>({
      query: (req) => ({ url: `/settings/${req.params.key}`, method: 'PUT', body: req.body }),
      invalidatesTags: [tagTypes.settings, tagTypes.pricesAndServices],
    }),

    getAuditLogs: builder.query<IGetAuditLogsResponse, IGetAuditLogsParams | void>({
      query: (params) => ({ url: '/audit-logs', method: 'GET', params: params || undefined }),
      providesTags: [tagTypes.auditLogs],
    }),
  }),
});

export const {
  useGetSettingsQuery,
  useUpdateSettingMutation,
  useGetAuditLogsQuery,
} = administrationApi;

export default administrationApi;

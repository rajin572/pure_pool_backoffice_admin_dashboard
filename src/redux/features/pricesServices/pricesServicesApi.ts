import { baseApi } from '../../api/baseApi';
import { tagTypes } from '../../tagTypes';
import type {
  IGetPlansResponse,
  IPlanResponse,
  ICreatePlanPayload,
  IUpdatePlanPayload,
  IGetCatalogItemsResponse,
  ICatalogItemResponse,
  ICreateCatalogItemPayload,
  IUpdateCatalogItemPayload,
  IReorderCatalogPayload,
  IReorderCatalogResponse,
  IDeleteCatalogItemResponse,
  IGetWaterRangesResponse,
  IGetSettingsPoliciesResponse,
  IUpdateLabourRateResponse,
  TCatalogItemKind,
} from '@/types';

export const pricesServicesApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    // Plans
    getPlans: builder.query<IGetPlansResponse, void>({
      query: () => ({ url: '/plans', method: 'GET' }),
      providesTags: [tagTypes.pricesAndServices],
    }),

    createPlan: builder.mutation<IPlanResponse, { body: ICreatePlanPayload }>({
      query: (req) => ({ url: '/plans', method: 'POST', body: req.body }),
      invalidatesTags: [tagTypes.pricesAndServices],
    }),

    updatePlan: builder.mutation<
      IPlanResponse,
      { params: { id: string }; body: IUpdatePlanPayload }
    >({
      query: (req) => ({ url: `/plans/${req.params.id}`, method: 'PATCH', body: req.body }),
      invalidatesTags: [tagTypes.pricesAndServices],
    }),

    // Catalog items (parts, chemicals, equipment types/brands, checklist tasks)
    getCatalogItems: builder.query<IGetCatalogItemsResponse, { kind?: TCatalogItemKind }>({
      query: (req) => ({ url: '/catalog', method: 'GET', params: { ...req, limit: 100 } }),
      providesTags: [tagTypes.pricesAndServices],
    }),

    createCatalogItem: builder.mutation<
      ICatalogItemResponse,
      { body: ICreateCatalogItemPayload }
    >({
      query: (req) => ({ url: '/catalog', method: 'POST', body: req.body }),
      invalidatesTags: [tagTypes.pricesAndServices],
    }),

    updateCatalogItem: builder.mutation<
      ICatalogItemResponse,
      { params: { id: string }; body: IUpdateCatalogItemPayload }
    >({
      query: (req) => ({ url: `/catalog/${req.params.id}`, method: 'PATCH', body: req.body }),
      invalidatesTags: [tagTypes.pricesAndServices],
    }),

    deleteCatalogItem: builder.mutation<IDeleteCatalogItemResponse, { params: { id: string } }>({
      query: (req) => ({ url: `/catalog/${req.params.id}`, method: 'DELETE' }),
      invalidatesTags: [tagTypes.pricesAndServices],
    }),

    reorderCatalogItems: builder.mutation<
      IReorderCatalogResponse,
      { body: IReorderCatalogPayload }
    >({
      query: (req) => ({ url: '/catalog/order', method: 'PUT', body: req.body }),
      invalidatesTags: [tagTypes.pricesAndServices],
    }),

    // Water ranges — read-only until qa.md Q-36 is answered (no confirmed write endpoint for all four readings)
    getWaterRanges: builder.query<IGetWaterRangesResponse, void>({
      query: () => ({ url: '/water-ranges', method: 'GET' }),
      providesTags: [tagTypes.pricesAndServices],
    }),

    // Labour rate lives under Administration (Settings), but its field is on this page
    getSettingsPolicies: builder.query<IGetSettingsPoliciesResponse, void>({
      query: () => ({ url: '/settings/policies', method: 'GET' }),
      providesTags: [tagTypes.pricesAndServices],
    }),

    updateLabourRate: builder.mutation<
      IUpdateLabourRateResponse,
      { body: { value: { hourlyRateEUR: number } } }
    >({
      query: (req) => ({ url: '/settings/labourRate', method: 'PUT', body: req.body }),
      invalidatesTags: [tagTypes.pricesAndServices],
    }),
  }),
});

export const {
  useGetPlansQuery,
  useCreatePlanMutation,
  useUpdatePlanMutation,
  useGetCatalogItemsQuery,
  useCreateCatalogItemMutation,
  useUpdateCatalogItemMutation,
  useDeleteCatalogItemMutation,
  useReorderCatalogItemsMutation,
  useGetWaterRangesQuery,
  useGetSettingsPoliciesQuery,
  useUpdateLabourRateMutation,
} = pricesServicesApi;

export default pricesServicesApi;

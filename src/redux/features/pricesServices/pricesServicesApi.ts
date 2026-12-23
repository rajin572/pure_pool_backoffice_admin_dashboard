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
  IApiResponse,
  ICostSummary,
  IStockItem,
  IStockMovement,
  IStockMovementBody,
  IApiListResponse,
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

    // Inventory and costs
    getStockItems: builder.query<IApiResponse<IStockItem[]>, void>({
      query: () => ({ url: '/stock-items', method: 'GET' }),
      providesTags: [tagTypes.pricesAndServices],
    }),
    createStockItem: builder.mutation<IApiResponse<IStockItem>, { body: { name: string; sku?: string } }>({
      query: (req) => ({ url: '/stock-items', method: 'POST', body: req.body }),
      invalidatesTags: [tagTypes.pricesAndServices],
    }),
    updateStockItem: builder.mutation<
      IApiResponse<IStockItem>,
      { params: { id: string }; body: { name?: string; sku?: string; active?: boolean } }
    >({
      query: (req) => ({ url: `/stock-items/${req.params.id}`, method: 'PATCH', body: req.body }),
      invalidatesTags: [tagTypes.pricesAndServices],
    }),
    addStockMovement: builder.mutation<
      IApiResponse<{ item: IStockItem; movement: IStockMovement }>,
      { params: { id: string }; body: IStockMovementBody }
    >({
      query: (req) => ({ url: `/stock-items/${req.params.id}/movements`, method: 'POST', body: req.body }),
      invalidatesTags: [tagTypes.pricesAndServices],
    }),
    getStockMovements: builder.query<IApiListResponse<IStockMovement>, { stockItemId?: string; page?: number; limit?: number }>({
      query: (params) => ({ url: '/stock-movements', method: 'GET', params }),
      providesTags: [tagTypes.pricesAndServices],
    }),
    getCostSummary: builder.query<IApiResponse<ICostSummary>, { from?: string; to?: string }>({
      query: (params) => ({ url: '/costs/summary', method: 'GET', params }),
      providesTags: [tagTypes.pricesAndServices],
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

    // Water ranges: read here, edited per range with updateCatalogItem (PATCH /catalog/:id, qa.md Q-36)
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
  useGetStockItemsQuery,
  useCreateStockItemMutation,
  useUpdateStockItemMutation,
  useAddStockMovementMutation,
  useGetStockMovementsQuery,
  useGetCostSummaryQuery,
} = pricesServicesApi;

export default pricesServicesApi;

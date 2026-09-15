import { baseApi } from '../../api/baseApi';
import { tagTypes } from '../../tagTypes';
import {
  IGetPricesAndServicesResponse,
  IUpdatePricesResponse,
  ICreatePlanPayload,
  IUpdatePlanPayload,
  IUpdateLabourRatePayload,
  ICreatePartPayload,
  IUpdatePartPayload,
  ICreateEquipmentPayload,
  IUpdateEquipmentPayload,
  ICreateChemicalPayload,
  IUpdateChemicalPayload,
  IUpdateWaterRangesPayload,
  ICreateChecklistPayload,
  IUpdateChecklistPayload,
  IReorderChecklistPayload,
} from '@/types';

export const pricesServicesApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    getPricesAndServices: builder.query<IGetPricesAndServicesResponse, void>({
      query: () => ({
        url: '/admin/settings/prices-and-services',
        method: 'GET',
      }),
      providesTags: [tagTypes.pricesAndServices],
    }),

    // Plans
    createPlan: builder.mutation<IUpdatePricesResponse, ICreatePlanPayload>({
      query: (body) => ({
        url: '/admin/settings/plans',
        method: 'POST',
        body,
      }),
      invalidatesTags: [tagTypes.pricesAndServices],
    }),

    updatePlan: builder.mutation<
      IUpdatePricesResponse,
      { id: string } & IUpdatePlanPayload
    >({
      query: ({ id, ...body }) => ({
        url: `/admin/settings/plans/${id}`,
        method: 'PATCH',
        body,
      }),
      invalidatesTags: [tagTypes.pricesAndServices],
    }),

    deletePlan: builder.mutation<IUpdatePricesResponse, string>({
      query: (id) => ({
        url: `/admin/settings/plans/${id}`,
        method: 'DELETE',
      }),
      invalidatesTags: [tagTypes.pricesAndServices],
    }),

    // Labour rate
    updateLabourRate: builder.mutation<
      IUpdatePricesResponse,
      IUpdateLabourRatePayload
    >({
      query: (body) => ({
        url: '/admin/settings/labour-rate',
        method: 'PATCH',
        body,
      }),
      invalidatesTags: [tagTypes.pricesAndServices],
    }),

    // Parts
    createPart: builder.mutation<IUpdatePricesResponse, ICreatePartPayload>({
      query: (body) => ({
        url: '/admin/settings/parts',
        method: 'POST',
        body,
      }),
      invalidatesTags: [tagTypes.pricesAndServices],
    }),

    updatePart: builder.mutation<
      IUpdatePricesResponse,
      { id: string } & IUpdatePartPayload
    >({
      query: ({ id, ...body }) => ({
        url: `/admin/settings/parts/${id}`,
        method: 'PATCH',
        body,
      }),
      invalidatesTags: [tagTypes.pricesAndServices],
    }),

    deletePart: builder.mutation<IUpdatePricesResponse, string>({
      query: (id) => ({
        url: `/admin/settings/parts/${id}`,
        method: 'DELETE',
      }),
      invalidatesTags: [tagTypes.pricesAndServices],
    }),

    // Equipment
    createEquipment: builder.mutation<
      IUpdatePricesResponse,
      ICreateEquipmentPayload
    >({
      query: (body) => ({
        url: '/admin/settings/equipment',
        method: 'POST',
        body,
      }),
      invalidatesTags: [tagTypes.pricesAndServices],
    }),

    updateEquipment: builder.mutation<
      IUpdatePricesResponse,
      { id: string } & IUpdateEquipmentPayload
    >({
      query: ({ id, ...body }) => ({
        url: `/admin/settings/equipment/${id}`,
        method: 'PATCH',
        body,
      }),
      invalidatesTags: [tagTypes.pricesAndServices],
    }),

    deleteEquipment: builder.mutation<IUpdatePricesResponse, string>({
      query: (id) => ({
        url: `/admin/settings/equipment/${id}`,
        method: 'DELETE',
      }),
      invalidatesTags: [tagTypes.pricesAndServices],
    }),

    // Chemicals
    createChemical: builder.mutation<
      IUpdatePricesResponse,
      ICreateChemicalPayload
    >({
      query: (body) => ({
        url: '/admin/settings/chemicals',
        method: 'POST',
        body,
      }),
      invalidatesTags: [tagTypes.pricesAndServices],
    }),

    updateChemical: builder.mutation<
      IUpdatePricesResponse,
      { id: string } & IUpdateChemicalPayload
    >({
      query: ({ id, ...body }) => ({
        url: `/admin/settings/chemicals/${id}`,
        method: 'PATCH',
        body,
      }),
      invalidatesTags: [tagTypes.pricesAndServices],
    }),

    deleteChemical: builder.mutation<IUpdatePricesResponse, string>({
      query: (id) => ({
        url: `/admin/settings/chemicals/${id}`,
        method: 'DELETE',
      }),
      invalidatesTags: [tagTypes.pricesAndServices],
    }),

    // Water ranges
    updateWaterRanges: builder.mutation<
      IUpdatePricesResponse,
      IUpdateWaterRangesPayload
    >({
      query: (body) => ({
        url: '/admin/settings/water-ranges',
        method: 'PUT',
        body,
      }),
      invalidatesTags: [tagTypes.pricesAndServices],
    }),

    // Checklist
    createChecklistItem: builder.mutation<
      IUpdatePricesResponse,
      ICreateChecklistPayload
    >({
      query: (body) => ({
        url: '/admin/settings/checklist',
        method: 'POST',
        body,
      }),
      invalidatesTags: [tagTypes.pricesAndServices],
    }),

    updateChecklistItem: builder.mutation<
      IUpdatePricesResponse,
      { id: string } & IUpdateChecklistPayload
    >({
      query: ({ id, ...body }) => ({
        url: `/admin/settings/checklist/${id}`,
        method: 'PATCH',
        body,
      }),
      invalidatesTags: [tagTypes.pricesAndServices],
    }),

    deleteChecklistItem: builder.mutation<IUpdatePricesResponse, string>({
      query: (id) => ({
        url: `/admin/settings/checklist/${id}`,
        method: 'DELETE',
      }),
      invalidatesTags: [tagTypes.pricesAndServices],
    }),

    reorderChecklist: builder.mutation<
      IUpdatePricesResponse,
      IReorderChecklistPayload
    >({
      query: (body) => ({
        url: '/admin/settings/checklist/reorder',
        method: 'PUT',
        body,
      }),
      invalidatesTags: [tagTypes.pricesAndServices],
    }),
  }),
});

export const {
  useGetPricesAndServicesQuery,
  useCreatePlanMutation,
  useUpdatePlanMutation,
  useDeletePlanMutation,
  useUpdateLabourRateMutation,
  useCreatePartMutation,
  useUpdatePartMutation,
  useDeletePartMutation,
  useCreateEquipmentMutation,
  useUpdateEquipmentMutation,
  useDeleteEquipmentMutation,
  useCreateChemicalMutation,
  useUpdateChemicalMutation,
  useDeleteChemicalMutation,
  useUpdateWaterRangesMutation,
  useCreateChecklistItemMutation,
  useUpdateChecklistItemMutation,
  useDeleteChecklistItemMutation,
  useReorderChecklistMutation,
} = pricesServicesApi;

export default pricesServicesApi;


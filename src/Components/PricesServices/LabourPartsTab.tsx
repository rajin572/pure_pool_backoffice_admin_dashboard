import { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { Trash2 } from 'lucide-react';
import { Switch } from '@/Components/ui/switch';
import ReuseableForm from '@/Components/ui/CustomUi/ReuseForm/ReuseableForm';
import { FormInput } from '@/Components/ui/CustomUi/ReuseForm/Form';
import SpinLoader from '@/Components/ui/CustomUi/SpinLoader';
import ConfirmModal from '@/Components/ui/CustomUi/Modal/ConfirmModal';
import { ICatalogItem } from '@/types';
import {
  useGetCatalogItemsQuery,
  useCreateCatalogItemMutation,
  useUpdateCatalogItemMutation,
  useDeleteCatalogItemMutation,
  useGetSettingsPoliciesQuery,
  useUpdateLabourRateMutation,
} from '@/redux/features/pricesServices/pricesServicesApi';
import tryCatchWrapper from '@/utils/tryCatchWrapper';

const labourSchema = z.object({
  hourlyRateEUR: z.union([z.string(), z.number()]),
});

const partSchema = z.object({
  name: z.string().min(1, 'Part name is required'),
  category: z.string().min(1, 'Type is required'),
  unitPrice: z.union([z.string(), z.number()]),
});

interface LabourFormValues {
  hourlyRateEUR: string | number;
}
interface PartFormValues {
  name: string;
  category: string;
  unitPrice: string | number;
}

function LabourRateCard() {
  const { data, isLoading, isError, error, refetch } = useGetSettingsPoliciesQuery();
  const [updateLabourRate, { isLoading: isSaving }] = useUpdateLabourRateMutation();

  const form = useForm<LabourFormValues>({
    resolver: zodResolver(labourSchema),
    defaultValues: { hourlyRateEUR: '' },
  });

  useEffect(() => {
    if (data?.data.labourRate) {
      form.reset({ hourlyRateEUR: data.data.labourRate.hourlyRateEUR });
    }
  }, [data, form]);

  const handleSaveLabourRate = (values: LabourFormValues) => {
    tryCatchWrapper(
      updateLabourRate,
      { body: { value: { hourlyRateEUR: Number(values.hourlyRateEUR) } } },
      { toastLoadingMessage: 'Saving labour rate...', toastSuccessMessage: 'Labour rate updated' },
    );
  };

  return (
    <div className="bg-white rounded-2xl border border-[#E8E8E4] p-6">
      <h3 className="font-semibold text-base text-[#101828] mb-3">Labour rate</h3>
      {isLoading ? (
        <SpinLoader />
      ) : isError ? (
        <div className="text-center">
          <p className="text-sm text-[#344054]">
            {(error as { data?: { error?: { message?: string } } } | undefined)?.data?.error
              ?.message ?? "We couldn't load the labour rate."}
          </p>
          <button
            type="button"
            onClick={() => refetch()}
            className="mt-2 text-sm font-medium text-[#1668D6] hover:underline cursor-pointer"
          >
            Try again
          </button>
        </div>
      ) : (
        <ReuseableForm form={form} onSubmit={handleSaveLabourRate}>
          <div className="flex items-center gap-3">
            <span className="text-base font-normal text-[#101828]">€</span>
            <div className="w-28">
              <FormInput
                control={form.control}
                name="hourlyRateEUR"
                type="number"
                className="h-10 text-base font-normal bg-[#F2F4F7] border-transparent rounded-lg focus:bg-white focus:border-[#1668D6]"
              />
            </div>
            <span className="text-sm text-[#6B6D75]">per hour</span>
            <button
              type="submit"
              disabled={isSaving}
              className="bg-[#1668D6] hover:bg-[#1255b0] text-white px-4 py-2 rounded-lg text-sm font-medium cursor-pointer transition-colors disabled:opacity-60"
            >
              Save
            </button>
          </div>
        </ReuseableForm>
      )}
      <p className="text-xs text-[#6B6D75] mt-3">
        Used to fill in quote lines automatically when technicians log labour time.
      </p>
    </div>
  );
}

function PartsListCard() {
  const { data, isLoading, isError, error, refetch } = useGetCatalogItemsQuery({ kind: 'PART' });
  const [createPart, { isLoading: isCreating }] = useCreateCatalogItemMutation();
  const [updatePart] = useUpdateCatalogItemMutation();
  const [deletePart, { isLoading: isDeleting }] = useDeleteCatalogItemMutation();
  const [isAdding, setIsAdding] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [partToDelete, setPartToDelete] = useState<ICatalogItem | null>(null);

  const addForm = useForm<PartFormValues>({
    resolver: zodResolver(partSchema),
    defaultValues: { name: '', category: '', unitPrice: '' },
  });

  const editForm = useForm<PartFormValues>({
    resolver: zodResolver(partSchema),
  });

  const handleStartEdit = (part: ICatalogItem) => {
    setEditingId(part._id);
    editForm.reset({
      name: part.name,
      category: part.category ?? '',
      unitPrice: part.unitPrice ?? 0,
    });
  };

  const handleSaveEdit = async (values: PartFormValues) => {
    if (!editingId) return;
    const res = await tryCatchWrapper(
      updatePart,
      {
        params: { id: editingId },
        body: {
          name: values.name,
          category: values.category,
          unitPrice: Number(values.unitPrice),
        },
      },
      { toastLoadingMessage: 'Saving part...', toastSuccessMessage: 'Part updated' },
    );
    if (res?.success) setEditingId(null);
  };

  const handleToggleActive = (id: string, active: boolean) => {
    tryCatchWrapper(
      updatePart,
      { params: { id }, body: { active } },
      { toastLoadingMessage: active ? 'Activating part...' : 'Deactivating part...' },
    );
  };

  const handleAddSubmit = async (values: PartFormValues) => {
    const res = await tryCatchWrapper(
      createPart,
      {
        body: {
          kind: 'PART',
          name: values.name,
          category: values.category,
          unitPrice: Number(values.unitPrice),
        },
      },
      { toastLoadingMessage: 'Creating part...', toastSuccessMessage: 'Part created' },
    );
    if (res?.success) {
      setIsAdding(false);
      addForm.reset();
    }
  };

  const handleDeleteConfirm = async (part: ICatalogItem) => {
    const res = await tryCatchWrapper(
      deletePart,
      { params: { id: part._id } },
      { toastLoadingMessage: 'Deleting part...', toastSuccessMessage: 'Part deleted' },
    );
    if (res?.success) setPartToDelete(null);
  };

  const parts = data?.data ?? [];

  return (
    <div className="bg-white rounded-2xl border border-[#E8E8E4] p-6">
      <h3 className="font-semibold text-base text-[#101828] mb-4">Parts list</h3>

      {isLoading ? (
        <SpinLoader />
      ) : isError ? (
        <div className="text-center py-6">
          <p className="text-sm text-[#344054]">
            {(error as { data?: { error?: { message?: string } } } | undefined)?.data?.error
              ?.message ?? "We couldn't load the parts list."}
          </p>
          <button
            type="button"
            onClick={() => refetch()}
            className="mt-2 text-sm font-medium text-[#1668D6] hover:underline cursor-pointer"
          >
            Try again
          </button>
        </div>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm min-w-[600px]">
            <thead>
              <tr className="border-b border-[#E8E8E4] text-[#6B6D75] text-xs uppercase tracking-wider">
                <th className="py-3 px-4 font-medium w-1/3">PART</th>
                <th className="py-3 px-4 font-medium w-1/4">TYPE</th>
                <th className="py-3 px-4 font-medium w-1/4">USUAL PRICE</th>
                <th className="py-3 px-4 font-medium">ACTIVE</th>
                <th className="py-3 px-4 font-medium text-right"></th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E8E8E4]">
              {parts.length === 0 && (
                <tr>
                  <td colSpan={5} className="py-8 px-4 text-center text-sm text-[#6B6D75]">
                    No parts yet.
                  </td>
                </tr>
              )}
              {parts.map((part) => {
                const isEditing = editingId === part._id;

                if (isEditing) {
                  return (
                    <tr key={part._id} className="bg-[#F8F9FA]/60">
                      <td colSpan={5} className="py-3 px-4">
                        <ReuseableForm form={editForm} onSubmit={handleSaveEdit}>
                          <div className="flex flex-wrap items-center gap-4">
                            <div className="w-52">
                              <FormInput
                                control={editForm.control}
                                name="name"
                                placeholder="Part name"
                                className="h-9 bg-white"
                              />
                            </div>
                            <div className="w-36">
                              <FormInput
                                control={editForm.control}
                                name="category"
                                placeholder="Type"
                                className="h-9 bg-white"
                              />
                            </div>
                            <div className="w-32 relative flex items-center">
                              <span className="absolute left-2.5 text-xs text-[#6B6D75]">€</span>
                              <FormInput
                                control={editForm.control}
                                name="unitPrice"
                                type="number"
                                placeholder="Price"
                                className="h-9 pl-6 bg-white"
                              />
                            </div>
                            <div className="flex items-center gap-2">
                              <button
                                type="submit"
                                className="bg-[#1668D6] hover:bg-[#1255b0] text-white px-3.5 py-1.5 rounded-lg text-xs font-medium cursor-pointer transition-colors"
                              >
                                Save
                              </button>
                              <button
                                type="button"
                                onClick={() => setEditingId(null)}
                                className="bg-[#F2F4F7] hover:bg-[#E4E7EC] text-[#4B5563] px-3.5 py-1.5 rounded-lg text-xs font-medium cursor-pointer transition-colors"
                              >
                                Cancel
                              </button>
                            </div>
                          </div>
                        </ReuseableForm>
                      </td>
                    </tr>
                  );
                }

                return (
                  <tr key={part._id} className="hover:bg-[#F9FAFB]/50 transition-colors">
                    <td className="py-4 px-4 font-semibold text-[#101828]">{part.name}</td>
                    <td className="py-4 px-4 text-[#101828]">{part.category}</td>
                    <td className="py-4 px-4 text-[#101828]">
                      €{(part.unitPrice ?? 0).toFixed(2)}
                    </td>
                    <td className="py-4 px-4">
                      <Switch
                        checked={part.active}
                        onCheckedChange={(checked) => handleToggleActive(part._id, checked)}
                        className="data-[state=checked]:bg-[#1668D6] data-[state=unchecked]:bg-[#E5E7EB]"
                      />
                    </td>
                    <td className="py-4 px-4 text-right">
                      <div className="flex items-center justify-end gap-2">
                        <button
                          onClick={() => handleStartEdit(part)}
                          className="px-3 py-1 text-xs border border-[#E5E7EB] rounded-lg text-[#1F2937] hover:bg-gray-50 font-medium cursor-pointer transition-colors"
                        >
                          Edit
                        </button>
                        <button
                          onClick={() => setPartToDelete(part)}
                          className="p-1.5 text-[#9CA3AF] hover:text-destructive transition-colors cursor-pointer"
                          aria-label="Delete part"
                        >
                          <Trash2 className="size-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      {/* Add Part Section */}
      {!isAdding ? (
        <button
          type="button"
          onClick={() => {
            setIsAdding(true);
            addForm.reset();
          }}
          className="text-[#1668D6] hover:text-[#1255b0] text-sm font-medium flex items-center gap-1 cursor-pointer mt-5 transition-colors"
        >
          + Add a part
        </button>
      ) : (
        <div className="mt-5 pt-4 border-t border-[#E8E8E4]">
          <ReuseableForm form={addForm} onSubmit={handleAddSubmit}>
            <div className="flex flex-wrap items-end gap-4">
              <div className="w-full sm:w-56">
                <label className="block text-xs font-medium text-[#4B5563] mb-1">Part name</label>
                <FormInput
                  control={addForm.control}
                  name="name"
                  placeholder="e.g. Pump seal"
                  className="h-10 bg-[#F8F9FA] border-[#E5E7EB] rounded-lg focus:bg-white"
                />
              </div>
              <div className="w-full sm:w-48">
                <label className="block text-xs font-medium text-[#4B5563] mb-1">Type</label>
                <FormInput
                  control={addForm.control}
                  name="category"
                  placeholder="e.g. Pump"
                  className="h-10 bg-[#F8F9FA] border-[#E5E7EB] rounded-lg focus:bg-white"
                />
              </div>
              <div className="w-full sm:w-36">
                <label className="block text-xs font-medium text-[#4B5563] mb-1">
                  Usual price
                </label>
                <div className="relative flex items-center">
                  <span className="absolute left-3 text-sm text-[#6B6D75]">€</span>
                  <FormInput
                    control={addForm.control}
                    name="unitPrice"
                    type="number"
                    placeholder="0.00"
                    className="h-10 pl-7 bg-[#F8F9FA] border-[#E5E7EB] rounded-lg focus:bg-white"
                  />
                </div>
              </div>
              <div className="flex items-center gap-2 pb-0.5">
                <button
                  type="submit"
                  disabled={isCreating}
                  className="bg-[#1668D6] hover:bg-[#1255b0] text-white px-5 py-2 rounded-lg text-sm font-medium cursor-pointer transition-colors disabled:opacity-60"
                >
                  Add
                </button>
                <button
                  type="button"
                  onClick={() => setIsAdding(false)}
                  className="bg-[#F2F4F7] hover:bg-[#E4E7EC] text-[#4B5563] px-4 py-2 rounded-lg text-sm font-medium cursor-pointer transition-colors"
                >
                  Cancel
                </button>
              </div>
            </div>
          </ReuseableForm>
        </div>
      )}

      <ConfirmModal<ICatalogItem>
        open={!!partToDelete}
        onCancel={() => setPartToDelete(null)}
        currentRecord={partToDelete}
        onConfirm={handleDeleteConfirm}
        title="Delete part"
        description={`Are you sure you want to delete "${partToDelete?.name}"? Parts already used in a visit report can't be deleted — turn them off instead.`}
        confirmText="Delete"
        variant="danger"
        iconPreset="delete"
        loading={isDeleting}
      />
    </div>
  );
}

export default function LabourPartsTab() {
  return (
    <div className="space-y-6">
      <LabourRateCard />
      <PartsListCard />
    </div>
  );
}

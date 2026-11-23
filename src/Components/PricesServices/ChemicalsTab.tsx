import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { Trash2 } from 'lucide-react';
import { Switch } from '@/Components/ui/switch';
import ReuseableForm from '@/Components/ui/CustomUi/ReuseForm/ReuseableForm';
import {
  FormInput,
  FormSelect,
  SelectItem,
} from '@/Components/ui/CustomUi/ReuseForm/Form';
import SpinLoader from '@/Components/ui/CustomUi/SpinLoader';
import ConfirmModal from '@/Components/ui/CustomUi/Modal/ConfirmModal';
import { CHEMICAL_UNITS, ICatalogItem, TChemicalUnit } from '@/types';
import {
  useGetCatalogItemsQuery,
  useCreateCatalogItemMutation,
  useUpdateCatalogItemMutation,
  useDeleteCatalogItemMutation,
} from '@/redux/features/pricesServices/pricesServicesApi';
import tryCatchWrapper from '@/utils/tryCatchWrapper';

const chemicalSchema = z.object({
  name: z.string().min(1, 'Chemical name is required'),
  unit: z.enum(CHEMICAL_UNITS),
  defaultQuantity: z.union([z.string(), z.number()]),
});

interface ChemicalFormValues {
  name: string;
  unit: TChemicalUnit;
  defaultQuantity: string | number;
}

export default function ChemicalsTab() {
  const { data, isLoading, isError, error, refetch } = useGetCatalogItemsQuery({
    kind: 'CHEMICAL',
  });
  const [createChemical, { isLoading: isCreating }] = useCreateCatalogItemMutation();
  const [updateChemical] = useUpdateCatalogItemMutation();
  const [deleteChemical, { isLoading: isDeleting }] = useDeleteCatalogItemMutation();
  const [isAdding, setIsAdding] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [chemToDelete, setChemToDelete] = useState<ICatalogItem | null>(null);

  const addForm = useForm<ChemicalFormValues>({
    resolver: zodResolver(chemicalSchema),
    defaultValues: { name: '', unit: 'kg', defaultQuantity: 0 },
  });

  const editForm = useForm<ChemicalFormValues>({
    resolver: zodResolver(chemicalSchema),
  });

  const handleStartEdit = (chem: ICatalogItem) => {
    setEditingId(chem._id);
    editForm.reset({
      name: chem.name,
      unit: (chem.unit as TChemicalUnit) ?? 'kg',
      defaultQuantity: chem.defaultQuantity ?? 0,
    });
  };

  const handleSaveEdit = async (values: ChemicalFormValues) => {
    if (!editingId) return;
    const res = await tryCatchWrapper(
      updateChemical,
      {
        params: { id: editingId },
        body: {
          name: values.name,
          unit: values.unit,
          defaultQuantity: Number(values.defaultQuantity),
        },
      },
      { toastLoadingMessage: 'Saving chemical...', toastSuccessMessage: 'Chemical updated' },
    );
    if (res?.success) setEditingId(null);
  };

  const handleToggleActive = (id: string, active: boolean) => {
    tryCatchWrapper(
      updateChemical,
      { params: { id }, body: { active } },
      { toastLoadingMessage: active ? 'Activating...' : 'Deactivating...' },
    );
  };

  const handleAddSubmit = async (values: ChemicalFormValues) => {
    const res = await tryCatchWrapper(
      createChemical,
      {
        body: {
          kind: 'CHEMICAL',
          name: values.name,
          unit: values.unit,
          defaultQuantity: Number(values.defaultQuantity),
        },
      },
      { toastLoadingMessage: 'Creating chemical...', toastSuccessMessage: 'Chemical created' },
    );
    if (res?.success) {
      setIsAdding(false);
      addForm.reset({ name: '', unit: 'kg', defaultQuantity: 0 });
    }
  };

  const handleDeleteConfirm = async (chem: ICatalogItem) => {
    const res = await tryCatchWrapper(
      deleteChemical,
      { params: { id: chem._id } },
      { toastLoadingMessage: 'Deleting chemical...', toastSuccessMessage: 'Chemical deleted' },
    );
    if (res?.success) setChemToDelete(null);
  };

  const chemicals = data?.data ?? [];

  return (
    <div className="bg-white rounded-2xl border border-[#E8E8E4] p-6">
      <p className="text-sm text-[#6B6D75] mb-6">
        What technicians record after each visit. Units come from a fixed list — the unit must be set correctly here to avoid errors in the technician app.
      </p>

      {isLoading ? (
        <SpinLoader />
      ) : isError ? (
        <div className="text-center py-6">
          <p className="text-sm text-[#344054]">
            {(error as { data?: { error?: { message?: string } } } | undefined)?.data?.error
              ?.message ?? "We couldn't load the chemicals list."}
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
                <th className="py-3 px-4 font-medium w-1/3">CHEMICAL</th>
                <th className="py-3 px-4 font-medium w-1/4">UNIT</th>
                <th className="py-3 px-4 font-medium w-1/4">USUAL AMOUNT</th>
                <th className="py-3 px-4 font-medium">ACTIVE</th>
                <th className="py-3 px-4 font-medium text-right"></th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E8E8E4]">
              {chemicals.length === 0 && (
                <tr>
                  <td colSpan={5} className="py-8 px-4 text-center text-sm text-[#6B6D75]">
                    No chemicals yet.
                  </td>
                </tr>
              )}
              {chemicals.map((chem) => {
                const isEditing = editingId === chem._id;

                if (isEditing) {
                  return (
                    <tr key={chem._id} className="bg-[#F8F9FA]/60">
                      <td colSpan={5} className="py-3 px-4">
                        <ReuseableForm form={editForm} onSubmit={handleSaveEdit}>
                          <div className="flex flex-wrap items-center gap-4">
                            <div className="w-56">
                              <FormInput
                                control={editForm.control}
                                name="name"
                                placeholder="Chemical name"
                                className="h-9 bg-white"
                              />
                            </div>
                            <div className="w-28">
                              <FormSelect
                                control={editForm.control}
                                name="unit"
                                placeholder="Unit"
                                triggerClassName="h-9 bg-white"
                              >
                                {CHEMICAL_UNITS.map((u) => (
                                  <SelectItem key={u} value={u}>
                                    {u}
                                  </SelectItem>
                                ))}
                              </FormSelect>
                            </div>
                            <div className="w-32">
                              <FormInput
                                control={editForm.control}
                                name="defaultQuantity"
                                type="number"
                                placeholder="Usual amount"
                                className="h-9 bg-white"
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
                  <tr key={chem._id} className="hover:bg-[#F9FAFB]/50 transition-colors">
                    <td className="py-4 px-4 font-semibold text-[#101828]">{chem.name}</td>
                    <td className="py-4 px-4 text-[#101828]">{chem.unit}</td>
                    <td className="py-4 px-4 text-[#101828]">
                      {chem.defaultQuantity} {chem.unit}
                    </td>
                    <td className="py-4 px-4">
                      <Switch
                        checked={chem.active}
                        onCheckedChange={(checked) => handleToggleActive(chem._id, checked)}
                        className="data-[state=checked]:bg-[#1668D6] data-[state=unchecked]:bg-[#E5E7EB]"
                      />
                    </td>
                    <td className="py-4 px-4 text-right">
                      <div className="flex items-center justify-end gap-2">
                        <button
                          onClick={() => handleStartEdit(chem)}
                          className="px-3 py-1 text-xs border border-[#E5E7EB] rounded-lg text-[#1F2937] hover:bg-gray-50 font-medium cursor-pointer transition-colors"
                        >
                          Edit
                        </button>
                        <button
                          onClick={() => setChemToDelete(chem)}
                          className="p-1.5 text-[#9CA3AF] hover:text-destructive transition-colors cursor-pointer"
                          aria-label="Delete chemical"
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

      {/* Add Chemical Section */}
      {!isAdding ? (
        <button
          type="button"
          onClick={() => {
            setIsAdding(true);
            addForm.reset({ name: '', unit: 'kg', defaultQuantity: 0 });
          }}
          className="text-[#1668D6] hover:text-[#1255b0] text-sm font-medium flex items-center gap-1 cursor-pointer mt-5 transition-colors"
        >
          + Add a chemical
        </button>
      ) : (
        <div className="mt-5 pt-4 border-t border-[#E8E8E4]">
          <ReuseableForm form={addForm} onSubmit={handleAddSubmit}>
            <div className="flex flex-wrap items-end gap-4">
              <div className="w-full sm:w-56">
                <label className="block text-xs font-medium text-[#4B5563] mb-1">
                  Chemical name
                </label>
                <FormInput
                  control={addForm.control}
                  name="name"
                  placeholder="e.g. Chlorine"
                  className="h-10 bg-[#F8F9FA] border-[#E5E7EB] rounded-lg focus:bg-white"
                />
              </div>
              <div className="w-full sm:w-28">
                <label className="block text-xs font-medium text-[#4B5563] mb-1">Unit</label>
                <FormSelect
                  control={addForm.control}
                  name="unit"
                  placeholder="Unit"
                  triggerClassName="h-10 bg-[#F8F9FA] border-[#E5E7EB] rounded-lg focus:bg-white"
                >
                  {CHEMICAL_UNITS.map((u) => (
                    <SelectItem key={u} value={u}>
                      {u}
                    </SelectItem>
                  ))}
                </FormSelect>
              </div>
              <div className="w-full sm:w-36">
                <label className="block text-xs font-medium text-[#4B5563] mb-1">
                  Usual amount
                </label>
                <FormInput
                  control={addForm.control}
                  name="defaultQuantity"
                  type="number"
                  placeholder="0"
                  className="h-10 bg-[#F8F9FA] border-[#E5E7EB] rounded-lg focus:bg-white"
                />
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
        open={!!chemToDelete}
        onCancel={() => setChemToDelete(null)}
        currentRecord={chemToDelete}
        onConfirm={handleDeleteConfirm}
        title="Delete chemical"
        description={`Are you sure you want to delete "${chemToDelete?.name}"? A chemical already used in a visit report can't be deleted — turn it off instead.`}
        confirmText="Delete"
        variant="danger"
        iconPreset="delete"
        loading={isDeleting}
      />
    </div>
  );
}

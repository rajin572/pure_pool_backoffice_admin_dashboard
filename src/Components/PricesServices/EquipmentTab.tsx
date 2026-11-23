import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { Pencil, Check, X, Trash2 } from 'lucide-react';
import { Switch } from '@/Components/ui/switch';
import ReuseableForm from '@/Components/ui/CustomUi/ReuseForm/ReuseableForm';
import { FormInput } from '@/Components/ui/CustomUi/ReuseForm/Form';
import SpinLoader from '@/Components/ui/CustomUi/SpinLoader';
import ConfirmModal from '@/Components/ui/CustomUi/Modal/ConfirmModal';
import { ICatalogItem, TCatalogItemKind } from '@/types';
import {
  useGetCatalogItemsQuery,
  useCreateCatalogItemMutation,
  useUpdateCatalogItemMutation,
  useDeleteCatalogItemMutation,
} from '@/redux/features/pricesServices/pricesServicesApi';
import tryCatchWrapper from '@/utils/tryCatchWrapper';

const equipmentSchema = z.object({
  name: z.string().min(1, 'Name is required'),
});

type EquipmentFormValues = z.infer<typeof equipmentSchema>;

function EquipmentColumn({
  kind,
  title,
  addLabel,
}: {
  kind: TCatalogItemKind;
  title: string;
  addLabel: string;
}) {
  const { data, isLoading, isError, error, refetch } = useGetCatalogItemsQuery({ kind });
  const [createItem, { isLoading: isCreating }] = useCreateCatalogItemMutation();
  const [updateItem] = useUpdateCatalogItemMutation();
  const [deleteItem, { isLoading: isDeleting }] = useDeleteCatalogItemMutation();
  const [editingId, setEditingId] = useState<string | null>(null);
  const [isAdding, setIsAdding] = useState(false);
  const [itemToDelete, setItemToDelete] = useState<ICatalogItem | null>(null);

  const editForm = useForm<EquipmentFormValues>({ resolver: zodResolver(equipmentSchema) });
  const addForm = useForm<EquipmentFormValues>({
    resolver: zodResolver(equipmentSchema),
    defaultValues: { name: '' },
  });

  const handleStartEdit = (item: ICatalogItem) => {
    setEditingId(item._id);
    editForm.reset({ name: item.name });
  };

  const handleSaveEdit = async (values: EquipmentFormValues) => {
    if (!editingId) return;
    const res = await tryCatchWrapper(
      updateItem,
      { params: { id: editingId }, body: { name: values.name } },
      { toastLoadingMessage: 'Saving...', toastSuccessMessage: 'Saved' },
    );
    if (res?.success) setEditingId(null);
  };

  const handleToggle = (id: string, active: boolean) => {
    tryCatchWrapper(
      updateItem,
      { params: { id }, body: { active } },
      { toastLoadingMessage: active ? 'Activating...' : 'Deactivating...' },
    );
  };

  const handleAdd = async (values: EquipmentFormValues) => {
    const res = await tryCatchWrapper(
      createItem,
      { body: { kind, name: values.name } },
      { toastLoadingMessage: 'Creating...', toastSuccessMessage: 'Created' },
    );
    if (res?.success) {
      setIsAdding(false);
      addForm.reset();
    }
  };

  const handleDeleteConfirm = async (item: ICatalogItem) => {
    const res = await tryCatchWrapper(
      deleteItem,
      { params: { id: item._id } },
      { toastLoadingMessage: 'Deleting...', toastSuccessMessage: 'Deleted' },
    );
    if (res?.success) setItemToDelete(null);
  };

  const items = data?.data ?? [];

  return (
    <div>
      <h4 className="text-xs font-semibold tracking-wider text-[#6B6D75] uppercase mb-3">
        {title}
      </h4>

      {isLoading ? (
        <SpinLoader />
      ) : isError ? (
        <div className="text-center py-4">
          <p className="text-sm text-[#344054]">
            {(error as { data?: { error?: { message?: string } } } | undefined)?.data?.error
              ?.message ?? "We couldn't load this list."}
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
        <div className="space-y-2">
          {items.length === 0 && (
            <p className="text-sm text-[#6B6D75] py-2">Nothing here yet.</p>
          )}
          {items.map((item) => {
            const isEditing = editingId === item._id;

            if (isEditing) {
              return (
                <div key={item._id} className="p-1 rounded-lg bg-[#F8F9FA]">
                  <ReuseableForm form={editForm} onSubmit={handleSaveEdit}>
                    <div className="flex items-center gap-2">
                      <div className="flex-1">
                        <FormInput
                          control={editForm.control}
                          name="name"
                          placeholder="Name"
                          className="h-9 bg-white"
                        />
                      </div>
                      <button
                        type="submit"
                        className="size-8 flex items-center justify-center rounded-lg bg-[#1668D6] text-white hover:bg-[#1255b0] transition-colors cursor-pointer"
                      >
                        <Check className="size-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => setEditingId(null)}
                        className="size-8 flex items-center justify-center rounded-lg text-gray-400 hover:text-gray-600 hover:bg-gray-100 transition-colors cursor-pointer"
                      >
                        <X className="size-4" />
                      </button>
                    </div>
                  </ReuseableForm>
                </div>
              );
            }

            return (
              <div
                key={item._id}
                className="py-2.5 px-3 flex items-center justify-between border-b border-[#F2F4F7] hover:bg-[#F9FAFB] rounded-lg transition-colors"
              >
                <span className="text-sm font-medium text-[#101828]">{item.name}</span>
                <div className="flex items-center gap-3">
                  <Switch
                    checked={item.active}
                    onCheckedChange={(checked) => handleToggle(item._id, checked)}
                    className="data-[state=checked]:bg-[#1668D6] data-[state=unchecked]:bg-[#E5E7EB]"
                  />
                  <button
                    type="button"
                    onClick={() => handleStartEdit(item)}
                    className="p-1 text-[#9CA3AF] hover:text-[#111827] transition-colors cursor-pointer"
                  >
                    <Pencil className="size-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setItemToDelete(item)}
                    className="p-1 text-[#9CA3AF] hover:text-destructive transition-colors cursor-pointer"
                    aria-label="Delete"
                  >
                    <Trash2 className="size-3.5" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Add */}
      {!isAdding ? (
        <button
          type="button"
          onClick={() => {
            setIsAdding(true);
            addForm.reset();
          }}
          className="text-[#1668D6] hover:text-[#1255b0] text-sm font-medium flex items-center gap-1 cursor-pointer mt-4 transition-colors"
        >
          {addLabel}
        </button>
      ) : (
        <div className="mt-3 p-2 bg-[#F8F9FA] rounded-lg border border-[#E8E8E4]">
          <ReuseableForm form={addForm} onSubmit={handleAdd}>
            <div className="flex items-center gap-2">
              <div className="flex-1">
                <FormInput
                  control={addForm.control}
                  name="name"
                  placeholder="Name"
                  className="h-9 bg-white"
                />
              </div>
              <button
                type="submit"
                disabled={isCreating}
                className="bg-[#1668D6] hover:bg-[#1255b0] text-white px-3.5 py-1.5 rounded-lg text-xs font-medium cursor-pointer transition-colors disabled:opacity-60"
              >
                Add
              </button>
              <button
                type="button"
                onClick={() => setIsAdding(false)}
                className="bg-[#F2F4F7] hover:bg-[#E4E7EC] text-[#4B5563] px-3.5 py-1.5 rounded-lg text-xs font-medium cursor-pointer transition-colors"
              >
                Cancel
              </button>
            </div>
          </ReuseableForm>
        </div>
      )}

      <ConfirmModal<ICatalogItem>
        open={!!itemToDelete}
        onCancel={() => setItemToDelete(null)}
        currentRecord={itemToDelete}
        onConfirm={handleDeleteConfirm}
        title="Delete item"
        description={`Are you sure you want to delete "${itemToDelete?.name}"? Items already in use can't be deleted — turn them off instead.`}
        confirmText="Delete"
        variant="danger"
        iconPreset="delete"
        loading={isDeleting}
      />
    </div>
  );
}

export default function EquipmentTab() {
  return (
    <div className="bg-white rounded-2xl border border-[#E8E8E4] p-6">
      <p className="text-sm text-[#6B6D75] mb-6">
        These fill the dropdowns when a technician registers equipment on a pool. Items already in use can be turned off but not deleted.
      </p>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
        <EquipmentColumn kind="EQUIPMENT_TYPE" title="Types" addLabel="+ Add type" />
        <EquipmentColumn kind="EQUIPMENT_BRAND" title="Brands" addLabel="+ Add brand" />
      </div>
    </div>
  );
}

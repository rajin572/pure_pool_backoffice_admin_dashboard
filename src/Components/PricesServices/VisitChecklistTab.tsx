import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { ChevronUp, ChevronDown, Pencil, Trash2 } from 'lucide-react';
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
  useReorderCatalogItemsMutation,
} from '@/redux/features/pricesServices/pricesServicesApi';
import tryCatchWrapper from '@/utils/tryCatchWrapper';

const checklistSchema = z.object({
  name: z.string().min(1, 'Task description is required'),
});

type ChecklistFormValues = z.infer<typeof checklistSchema>;

export default function VisitChecklistTab() {
  const { data, isLoading, isError, error, refetch } = useGetCatalogItemsQuery({
    kind: 'CHECKLIST_TASK',
  });
  const [createItem, { isLoading: isCreating }] = useCreateCatalogItemMutation();
  const [updateItem] = useUpdateCatalogItemMutation();
  const [deleteItem, { isLoading: isDeleting }] = useDeleteCatalogItemMutation();
  const [reorderItems] = useReorderCatalogItemsMutation();
  const [editingId, setEditingId] = useState<string | null>(null);
  const [isAdding, setIsAdding] = useState(false);
  const [itemToDelete, setItemToDelete] = useState<ICatalogItem | null>(null);

  const addForm = useForm<ChecklistFormValues>({
    resolver: zodResolver(checklistSchema),
    defaultValues: { name: '' },
  });

  const editForm = useForm<ChecklistFormValues>({
    resolver: zodResolver(checklistSchema),
  });

  const items = [...(data?.data ?? [])].sort((a, b) => a.sortOrder - b.sortOrder);

  const handleStartEdit = (item: ICatalogItem) => {
    setEditingId(item._id);
    editForm.reset({ name: item.name });
  };

  const handleSaveEdit = async (values: ChecklistFormValues) => {
    if (!editingId) return;
    const res = await tryCatchWrapper(
      updateItem,
      { params: { id: editingId }, body: { name: values.name } },
      { toastLoadingMessage: 'Saving task...', toastSuccessMessage: 'Task updated' },
    );
    if (res?.success) setEditingId(null);
  };

  const handleToggleActive = (id: string, active: boolean) => {
    tryCatchWrapper(
      updateItem,
      { params: { id }, body: { active } },
      { toastLoadingMessage: active ? 'Activating...' : 'Deactivating...' },
    );
  };

  const handleSwap = (index: number, otherIndex: number) => {
    const ids = items.map((item) => item._id);
    [ids[index], ids[otherIndex]] = [ids[otherIndex], ids[index]];
    tryCatchWrapper(
      reorderItems,
      { body: { ids } },
      { toastLoadingMessage: 'Reordering...', toastSuccessMessage: 'Order saved' },
    );
  };

  const handleAddSubmit = async (values: ChecklistFormValues) => {
    const res = await tryCatchWrapper(
      createItem,
      { body: { kind: 'CHECKLIST_TASK', name: values.name } },
      { toastLoadingMessage: 'Creating task...', toastSuccessMessage: 'Task created' },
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
      { toastLoadingMessage: 'Deleting task...', toastSuccessMessage: 'Task deleted' },
    );
    if (res?.success) setItemToDelete(null);
  };

  return (
    <div className="bg-white rounded-2xl border border-[#E8E8E4] p-6">
      <p className="text-sm text-[#6B6D75] mb-6">
        What technicians tick off during every visit. Reorder items by using the arrows. Items already used in visit reports can be turned off but not deleted.
      </p>

      {isLoading ? (
        <SpinLoader />
      ) : isError ? (
        <div className="text-center py-6">
          <p className="text-sm text-[#344054]">
            {(error as { data?: { error?: { message?: string } } } | undefined)?.data?.error
              ?.message ?? "We couldn't load the checklist."}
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
        <div className="space-y-3">
          {items.length === 0 && (
            <p className="text-sm text-[#6B6D75] py-2">No checklist tasks yet.</p>
          )}
          {items.map((item, index) => {
            const isEditing = editingId === item._id;

            if (isEditing) {
              return (
                <div
                  key={item._id}
                  className="bg-[#F8F9FA] border border-[#E5E7EB] rounded-2xl p-3"
                >
                  <ReuseableForm form={editForm} onSubmit={handleSaveEdit}>
                    <div className="flex items-center gap-3">
                      <div className="flex flex-col text-[#9CA3AF]">
                        <button
                          type="button"
                          onClick={() => handleSwap(index, index - 1)}
                          disabled={index === 0}
                          className="hover:text-[#111827] disabled:opacity-30 disabled:cursor-not-allowed"
                        >
                          <ChevronUp className="size-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleSwap(index, index + 1)}
                          disabled={index === items.length - 1}
                          className="hover:text-[#111827] disabled:opacity-30 disabled:cursor-not-allowed"
                        >
                          <ChevronDown className="size-3.5" />
                        </button>
                      </div>
                      <div className="flex-1">
                        <FormInput
                          control={editForm.control}
                          name="name"
                          placeholder="Task description"
                          className="h-10 bg-white"
                        />
                      </div>
                      <button
                        type="submit"
                        className="bg-[#1668D6] hover:bg-[#1255b0] text-white px-4 py-2 rounded-lg text-sm font-medium cursor-pointer transition-colors"
                      >
                        Save
                      </button>
                      <button
                        type="button"
                        onClick={() => setEditingId(null)}
                        className="bg-[#F2F4F7] hover:bg-[#E4E7EC] text-[#4B5563] px-4 py-2 rounded-lg text-sm font-medium cursor-pointer transition-colors"
                      >
                        Cancel
                      </button>
                    </div>
                  </ReuseableForm>
                </div>
              );
            }

            return (
              <div
                key={item._id}
                className="bg-white border border-[#E5E7EB] rounded-2xl px-4 py-3.5 flex items-center justify-between hover:border-gray-300 transition-colors"
              >
                <div className="flex items-center gap-4">
                  <div className="flex flex-col text-[#9CA3AF]">
                    <button
                      type="button"
                      onClick={() => handleSwap(index, index - 1)}
                      disabled={index === 0}
                      className="hover:text-[#111827] disabled:opacity-30 disabled:cursor-not-allowed cursor-pointer"
                    >
                      <ChevronUp className="size-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => handleSwap(index, index + 1)}
                      disabled={index === items.length - 1}
                      className="hover:text-[#111827] disabled:opacity-30 disabled:cursor-not-allowed cursor-pointer"
                    >
                      <ChevronDown className="size-4" />
                    </button>
                  </div>
                  <span className="text-sm font-medium text-[#101828]">{item.name}</span>
                </div>

                <div className="flex items-center gap-4">
                  <Switch
                    checked={item.active}
                    onCheckedChange={(checked) => handleToggleActive(item._id, checked)}
                    className="data-[state=checked]:bg-[#1668D6] data-[state=unchecked]:bg-[#E5E7EB]"
                  />
                  <button
                    type="button"
                    onClick={() => handleStartEdit(item)}
                    className="p-1 text-[#9CA3AF] hover:text-[#111827] transition-colors cursor-pointer"
                  >
                    <Pencil className="size-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setItemToDelete(item)}
                    className="p-1 text-[#9CA3AF] hover:text-destructive transition-colors cursor-pointer"
                    aria-label="Delete task"
                  >
                    <Trash2 className="size-4" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Add Task Section */}
      {!isAdding ? (
        <button
          type="button"
          onClick={() => {
            setIsAdding(true);
            addForm.reset({ name: '' });
          }}
          className="text-[#1668D6] hover:text-[#1255b0] text-sm font-medium flex items-center gap-1 cursor-pointer mt-5 transition-colors"
        >
          + Add a task
        </button>
      ) : (
        <div className="mt-4 p-3 bg-[#F8F9FA] rounded-2xl border border-[#E8E8E4]">
          <ReuseableForm form={addForm} onSubmit={handleAddSubmit}>
            <div className="flex items-center gap-3">
              <div className="flex-1">
                <FormInput
                  control={addForm.control}
                  name="name"
                  placeholder="Task description"
                  className="h-10 bg-white border-[#E5E7EB] rounded-lg"
                />
              </div>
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
          </ReuseableForm>
        </div>
      )}

      <ConfirmModal<ICatalogItem>
        open={!!itemToDelete}
        onCancel={() => setItemToDelete(null)}
        currentRecord={itemToDelete}
        onConfirm={handleDeleteConfirm}
        title="Delete checklist task"
        description={`Are you sure you want to delete "${itemToDelete?.name}"? Tasks already used in a visit report can't be deleted — turn them off instead.`}
        confirmText="Delete"
        variant="danger"
        iconPreset="delete"
        loading={isDeleting}
      />
    </div>
  );
}

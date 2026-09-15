import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { ChevronUp, ChevronDown, Pencil } from 'lucide-react';
import { Switch } from '@/Components/ui/switch';
import ReuseableForm from '@/Components/ui/CustomUi/ReuseForm/ReuseableForm';
import { FormInput } from '@/Components/ui/CustomUi/ReuseForm/Form';
import { IVisitChecklistItem } from '@/types';
import { INITIAL_CHECKLIST } from './data';
// import {
//   useCreateChecklistItemMutation,
//   useUpdateChecklistItemMutation,
//   useDeleteChecklistItemMutation,
//   useReorderChecklistMutation,
// } from '@/redux/features/pricesServices/pricesServicesApi';
// import { tryCatchWrapper } from '@/utils/tryCatchWrapper';

const checklistSchema = z.object({
  description: z.string().min(1, 'Task description is required'),
});

type ChecklistFormValues = z.infer<typeof checklistSchema>;

interface VisitChecklistTabProps {
  checklist?: IVisitChecklistItem[];
}

export default function VisitChecklistTab({
  checklist: initialChecklist,
}: VisitChecklistTabProps) {
  // TODO: wire to useCreateChecklistItemMutation, useUpdateChecklistItemMutation, useReorderChecklistMutation once the endpoint exists.
  // const [createChecklistItem] = useCreateChecklistItemMutation();
  // const [updateChecklistItem] = useUpdateChecklistItemMutation();
  // const [deleteChecklistItem] = useDeleteChecklistItemMutation();
  // const [reorderChecklist] = useReorderChecklistMutation();

  const [items, setItems] = useState<IVisitChecklistItem[]>(
    initialChecklist || INITIAL_CHECKLIST
  );
  const [editingId, setEditingId] = useState<string | null>(null);
  const [isAdding, setIsAdding] = useState(false);

  const addForm = useForm<ChecklistFormValues>({
    resolver: zodResolver(checklistSchema),
    defaultValues: { description: '' },
  });

  const editForm = useForm<ChecklistFormValues>({
    resolver: zodResolver(checklistSchema),
  });

  const handleStartEdit = (item: IVisitChecklistItem) => {
    setEditingId(item._id);
    editForm.reset({ description: item.description });
  };

  const handleSaveEdit = (values: ChecklistFormValues) => {
    // const res = await tryCatchWrapper(updateChecklistItem, { id: editingId, ...values });
    setItems((prev) =>
      prev.map((item) =>
        item._id === editingId
          ? { ...item, description: values.description }
          : item
      )
    );
    setEditingId(null);
  };

  const handleToggleActive = (id: string, active: boolean) => {
    // const res = await tryCatchWrapper(updateChecklistItem, { id, isActive: active });
    setItems((prev) =>
      prev.map((item) => (item._id === id ? { ...item, isActive: active } : item))
    );
  };

  const handleMoveUp = (index: number) => {
    if (index === 0) return;
    setItems((prev) => {
      const next = [...prev];
      const temp = next[index - 1];
      next[index - 1] = next[index];
      next[index] = temp;
      return next.map((item, idx) => ({ ...item, order: idx + 1 }));
    });
  };

  const handleMoveDown = (index: number) => {
    if (index === items.length - 1) return;
    setItems((prev) => {
      const next = [...prev];
      const temp = next[index + 1];
      next[index + 1] = next[index];
      next[index] = temp;
      return next.map((item, idx) => ({ ...item, order: idx + 1 }));
    });
  };

  const handleAddSubmit = (values: ChecklistFormValues) => {
    // const res = await tryCatchWrapper(createChecklistItem, { ...values, order: items.length + 1, isActive: true });
    const newItem: IVisitChecklistItem = {
      _id: `chk-${Date.now()}`,
      description: values.description,
      order: items.length + 1,
      isActive: true,
    };
    setItems((prev) => [...prev, newItem]);
    setIsAdding(false);
    addForm.reset();
  };

  return (
    <div className="bg-white rounded-2xl border border-[#E8E8E4] p-6">
      <p className="text-sm text-[#6B6D75] mb-6">
        What technicians tick off during every visit. Reorder items by using the arrows. Items already used in visit reports can be turned off but not deleted.
      </p>

      <div className="space-y-3">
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
                        onClick={() => handleMoveUp(index)}
                        disabled={index === 0}
                        className="hover:text-[#111827] disabled:opacity-30 disabled:cursor-not-allowed"
                      >
                        <ChevronUp className="size-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleMoveDown(index)}
                        disabled={index === items.length - 1}
                        className="hover:text-[#111827] disabled:opacity-30 disabled:cursor-not-allowed"
                      >
                        <ChevronDown className="size-3.5" />
                      </button>
                    </div>
                    <div className="flex-1">
                      <FormInput
                        control={editForm.control}
                        name="description"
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
                    onClick={() => handleMoveUp(index)}
                    disabled={index === 0}
                    className="hover:text-[#111827] disabled:opacity-30 disabled:cursor-not-allowed cursor-pointer"
                  >
                    <ChevronUp className="size-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => handleMoveDown(index)}
                    disabled={index === items.length - 1}
                    className="hover:text-[#111827] disabled:opacity-30 disabled:cursor-not-allowed cursor-pointer"
                  >
                    <ChevronDown className="size-4" />
                  </button>
                </div>
                <span className="text-sm font-medium text-[#101828]">
                  {item.description}
                </span>
              </div>

              <div className="flex items-center gap-4">
                <Switch
                  checked={item.isActive}
                  onCheckedChange={(checked) =>
                    handleToggleActive(item._id, checked)
                  }
                  className="data-[state=checked]:bg-[#1668D6] data-[state=unchecked]:bg-[#E5E7EB]"
                />
                <button
                  type="button"
                  onClick={() => handleStartEdit(item)}
                  className="p-1 text-[#9CA3AF] hover:text-[#111827] transition-colors cursor-pointer"
                >
                  <Pencil className="size-4" />
                </button>
              </div>
            </div>
          );
        })}
      </div>

      {/* Add Task Section */}
      {!isAdding ? (
        <button
          type="button"
          onClick={() => {
            setIsAdding(true);
            addForm.reset({ description: '' });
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
                  name="description"
                  placeholder="Task description"
                  className="h-10 bg-white border-[#E5E7EB] rounded-lg"
                />
              </div>
              <button
                type="submit"
                className="bg-[#1668D6] hover:bg-[#1255b0] text-white px-5 py-2 rounded-lg text-sm font-medium cursor-pointer transition-colors"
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
    </div>
  );
}


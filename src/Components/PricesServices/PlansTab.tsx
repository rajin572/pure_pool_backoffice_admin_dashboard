import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { Switch } from '@/Components/ui/switch';
import ReuseableForm from '@/Components/ui/CustomUi/ReuseForm/ReuseableForm';
import { FormInput } from '@/Components/ui/CustomUi/ReuseForm/Form';
import { IPlanItem } from '@/types';
import { INITIAL_PLANS } from './data';
// import {
//   useCreatePlanMutation,
//   useUpdatePlanMutation,
//   useDeletePlanMutation,
// } from '@/redux/features/pricesServices/pricesServicesApi';
// import { tryCatchWrapper } from '@/utils/tryCatchWrapper';

const planSchema = z.object({
  name: z.string().min(1, 'Name is required'),
  visitsIncluded: z.string().min(1, 'Visits is required'),
  pricePerYear: z.union([z.string(), z.number()]),
});

interface PlanFormValues {
  name: string;
  visitsIncluded: string;
  pricePerYear: string | number;
}

interface PlansTabProps {
  plans?: IPlanItem[];
}

export default function PlansTab({ plans: initialPlans }: PlansTabProps) {
  // TODO: wire to useCreatePlanMutation, useUpdatePlanMutation once the endpoint exists.
  // const [createPlan] = useCreatePlanMutation();
  // const [updatePlan] = useUpdatePlanMutation();
  // const [deletePlan] = useDeletePlanMutation();

  const [plans, setPlans] = useState<IPlanItem[]>(initialPlans || INITIAL_PLANS);
  const [isAdding, setIsAdding] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);

  const addForm = useForm<PlanFormValues>({
    resolver: zodResolver(planSchema),
    defaultValues: {
      name: '',
      visitsIncluded: '',
      pricePerYear: '',
    },
  });

  const editForm = useForm<PlanFormValues>({
    resolver: zodResolver(planSchema),
  });

  const handleStartEdit = (plan: IPlanItem) => {
    setEditingId(plan._id);
    editForm.reset({
      name: plan.name,
      visitsIncluded: plan.visitsIncluded,
      pricePerYear: plan.pricePerYear,
    });
  };

  const handleCancelEdit = () => {
    setEditingId(null);
  };

  const handleSaveEdit = (values: PlanFormValues) => {
    // const res = await tryCatchWrapper(updatePlan, {
    //   id: editingId,
    //   name: values.name,
    //   visitsIncluded: values.visitsIncluded,
    //   pricePerYear: Number(values.pricePerYear),
    // }, { toastLoadingMessage: "Saving plan..." });
    setPlans((prev) =>
      prev.map((item) =>
        item._id === editingId
          ? {
            ...item,
            name: values.name,
            visitsIncluded: values.visitsIncluded,
            pricePerYear: Number(values.pricePerYear),
          }
          : item
      )
    );
    setEditingId(null);
  };

  const handleToggleActive = (id: string, active: boolean) => {
    // const res = await tryCatchWrapper(updatePlan, { id, isActive: active });
    setPlans((prev) =>
      prev.map((item) => (item._id === id ? { ...item, isActive: active } : item))
    );
  };

  const handleAddSubmit = (values: PlanFormValues) => {
    // const res = await tryCatchWrapper(createPlan, {
    //   name: values.name,
    //   visitsIncluded: values.visitsIncluded,
    //   pricePerYear: Number(values.pricePerYear),
    //   isActive: true,
    // }, { toastLoadingMessage: "Creating plan..." });
    const newPlan: IPlanItem = {
      _id: `plan-${Date.now()}`,
      name: values.name,
      pricePerYear: Number(values.pricePerYear),
      visitsIncluded: values.visitsIncluded,
      isActive: true,
    };
    setPlans((prev) => [...prev, newPlan]);
    setIsAdding(false);
    addForm.reset();
  };

  return (
    <div className="bg-white rounded-2xl border border-[#E8E8E4] p-6">
      <div className="border border-[#E8E8E4] rounded-2xl overflow-x-auto bg-white shadow-xs">
        <table className="w-full text-left text-sm min-w-[540px]">
          <thead>
            <tr className="border-b border-[#E8E8E4] text-[#6B6D75] text-xs uppercase tracking-wider">
              <th className="py-3 px-4 font-medium w-1/4">NAME</th>
              <th className="py-3 px-4 font-medium w-1/4">PRICE PER YEAR</th>
              <th className="py-3 px-4 font-medium w-1/3">VISITS INCLUDED</th>
              <th className="py-3 px-4 font-medium">ACTIVE</th>
              <th className="py-3 px-4 font-medium text-right"></th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#E8E8E4]">
            {plans.map((plan) => {
              const isEditing = editingId === plan._id;

              if (isEditing) {
                return (
                  <tr key={plan._id} className="bg-[#F8F9FA]/60">
                    <td colSpan={5} className="py-3 px-4">
                      <ReuseableForm form={editForm} onSubmit={handleSaveEdit}>
                        <div className="flex flex-wrap items-center gap-4">
                          <div className="w-48">
                            <FormInput
                              control={editForm.control}
                              name="name"
                              placeholder="Plan Name"
                              className="h-9 bg-white"
                            />
                          </div>
                          <div className="w-36">
                            <FormInput
                              control={editForm.control}
                              name="pricePerYear"
                              type="number"
                              placeholder="Price"
                              className="h-9 bg-white"
                            />
                          </div>
                          <div className="flex-1 min-w-48">
                            <FormInput
                              control={editForm.control}
                              name="visitsIncluded"
                              placeholder="Visits Included"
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
                              onClick={handleCancelEdit}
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
                <tr key={plan._id} className="hover:bg-[#F9FAFB]/50 transition-colors">
                  <td className="py-4 px-4 font-semibold text-[#101828]">
                    {plan.name}
                  </td>
                  <td className="py-4 px-4 text-[#101828]">
                    €{plan.pricePerYear.toLocaleString()}
                  </td>
                  <td className="py-4 px-4 text-[#101828]">
                    {plan.visitsIncluded}
                  </td>
                  <td className="py-4 px-4">
                    <Switch
                      checked={plan.isActive}
                      onCheckedChange={(checked) => handleToggleActive(plan._id, checked)}
                      className="data-[state=checked]:bg-[#1668D6] data-[state=unchecked]:bg-[#E5E7EB]"
                    />
                  </td>
                  <td className="py-4 px-4 text-right">
                    <button
                      onClick={() => handleStartEdit(plan)}
                      className="px-3 py-1 text-xs border border-[#E5E7EB] rounded-lg text-[#1F2937] hover:bg-gray-50 font-medium cursor-pointer transition-colors"
                    >
                      Edit
                    </button>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {/* Add Plan Section */}
      {!isAdding ? (
        <button
          type="button"
          onClick={() => {
            setIsAdding(true);
            addForm.reset();
          }}
          className="text-[#1668D6] hover:text-[#1255b0] text-sm font-medium flex items-center gap-1 cursor-pointer mt-5 transition-colors"
        >
          + Add a plan
        </button>
      ) : (
        <div className="mt-5 pt-4 border-t border-[#E8E8E4]">
          <ReuseableForm form={addForm} onSubmit={handleAddSubmit}>
            <div className="flex flex-wrap items-end gap-4">
              <div className="w-full sm:w-56">
                <label className="block text-xs font-medium text-[#4B5563] mb-1">
                  Name
                </label>
                <FormInput
                  control={addForm.control}
                  name="name"
                  placeholder="Plan name"
                  className="h-10 bg-[#F8F9FA] border-[#E5E7EB] rounded-lg focus:bg-white"
                />
              </div>
              <div className="w-full sm:w-64">
                <label className="block text-xs font-medium text-[#4B5563] mb-1">
                  Visits
                </label>
                <FormInput
                  control={addForm.control}
                  name="visitsIncluded"
                  placeholder="e.g. Every week"
                  className="h-10 bg-[#F8F9FA] border-[#E5E7EB] rounded-lg focus:bg-white"
                />
              </div>
              <div className="w-full sm:w-40">
                <label className="block text-xs font-medium text-[#4B5563] mb-1">
                  Price per year
                </label>
                <div className="relative flex items-center">
                  <span className="absolute left-3 text-sm text-[#6B6D75]">€</span>
                  <FormInput
                    control={addForm.control}
                    name="pricePerYear"
                    type="number"
                    placeholder="0"
                    className="h-10 pl-7 bg-[#F8F9FA] border-[#E5E7EB] rounded-lg focus:bg-white"
                  />
                </div>
              </div>
              <div className="flex items-center gap-2 pb-0.5">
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
            </div>
          </ReuseableForm>
        </div>
      )}
    </div>
  );
}

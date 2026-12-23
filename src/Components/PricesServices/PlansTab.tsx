import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { Switch } from '@/Components/ui/switch';
import ReuseableForm from '@/Components/ui/CustomUi/ReuseForm/ReuseableForm';
import {
  FormInput,
  FormSelect,
  SelectItem,
} from '@/Components/ui/CustomUi/ReuseForm/Form';
import SpinLoader from '@/Components/ui/CustomUi/SpinLoader';
import { IPlanItem, TVisitFrequency } from '@/types';
import {
  useGetPlansQuery,
  useCreatePlanMutation,
  useUpdatePlanMutation,
} from '@/redux/features/pricesServices/pricesServicesApi';
import tryCatchWrapper from '@/utils/tryCatchWrapper';
import { parseAmount } from '@/utils/parseAmount';
import PlanTermsModal from './PlanTermsModal';

const VISIT_FREQUENCIES: { value: TVisitFrequency; label: string }[] = [
  { value: 'WEEKLY', label: 'Weekly' },
  { value: 'FORTNIGHTLY', label: 'Fortnightly' },
  { value: 'CUSTOM', label: 'Custom' },
];

// Prices are typed as the office writes them ("3.793,39" or "3793.39"); empty instalment price = not offered.
const priceOk = (v: string | number, optional: boolean) => {
  const t = String(v ?? '').trim();
  if (!t) return optional;
  const n = parseAmount(t);
  return Number.isFinite(n) && n >= 0;
};

const planSchema = z.object({
  name: z.string().min(1, 'Name is required'),
  visitFrequency: z.enum(['WEEKLY', 'FORTNIGHTLY', 'CUSTOM']),
  visitsPerYear: z.union([z.string(), z.number()]),
  annualPrice: z.union([z.string(), z.number()]).refine((v) => priceOk(v, false), 'Enter the price, e.g. 3793.39'),
  instalmentPrice: z.union([z.string(), z.number()]).refine((v) => priceOk(v, true), 'Enter a price, or leave empty'),
});

interface PlanFormValues {
  name: string;
  visitFrequency: TVisitFrequency;
  visitsPerYear: string | number;
  annualPrice: string | number;
  instalmentPrice: string | number;
}

const money = (n: number) => `€${n.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
const amountOf = (v: string | number) => (String(v ?? '').trim() ? parseAmount(String(v)) : 0);

const valuesOf = (plan: IPlanItem): PlanFormValues => ({
  name: plan.name,
  visitFrequency: plan.visitFrequency,
  visitsPerYear: plan.visitsPerYear,
  annualPrice: plan.annualPrice,
  instalmentPrice: plan.instalmentPrice || '',
});

function PlansTable({ plans }: { plans: IPlanItem[] }) {
  const [createPlan, { isLoading: isCreating }] = useCreatePlanMutation();
  const [updatePlan] = useUpdatePlanMutation();
  const [isAdding, setIsAdding] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [termsPlan, setTermsPlan] = useState<IPlanItem | null>(null);

  const addForm = useForm<PlanFormValues>({
    resolver: zodResolver(planSchema),
    defaultValues: { name: '', visitFrequency: 'WEEKLY', visitsPerYear: '', annualPrice: '', instalmentPrice: '' },
  });

  const editForm = useForm<PlanFormValues>({
    resolver: zodResolver(planSchema),
  });

  const handleStartEdit = (plan: IPlanItem) => {
    setEditingId(plan._id);
    editForm.reset(valuesOf(plan));
  };

  const handleSaveEdit = async (values: PlanFormValues) => {
    if (!editingId) return;
    const res = await tryCatchWrapper(
      updatePlan,
      {
        params: { id: editingId },
        body: {
          name: values.name,
          visitFrequency: values.visitFrequency,
          visitsPerYear: Number(values.visitsPerYear),
          annualPrice: amountOf(values.annualPrice),
          instalmentPrice: amountOf(values.instalmentPrice),
        },
      },
      { toastLoadingMessage: 'Saving plan...', toastSuccessMessage: 'Plan updated' },
    );
    if (res?.success) setEditingId(null);
  };

  const handleToggleActive = (id: string, active: boolean) => {
    tryCatchWrapper(
      updatePlan,
      { params: { id }, body: { active } },
      { toastLoadingMessage: active ? 'Activating plan...' : 'Deactivating plan...' },
    );
  };

  const handleAddSubmit = async (values: PlanFormValues) => {
    const res = await tryCatchWrapper(
      createPlan,
      {
        body: {
          name: values.name,
          visitFrequency: values.visitFrequency,
          visitsPerYear: Number(values.visitsPerYear),
          annualPrice: amountOf(values.annualPrice),
          instalmentPrice: amountOf(values.instalmentPrice),
        },
      },
      { toastLoadingMessage: 'Creating plan...', toastSuccessMessage: 'Plan created' },
    );
    if (res?.success) {
      setIsAdding(false);
      addForm.reset();
    }
  };

  return (
    <div className="bg-white rounded-2xl border border-[#E8E8E4] p-6">
      <div className="border border-[#E8E8E4] rounded-2xl overflow-x-auto bg-white shadow-xs">
        <table className="w-full text-left text-sm min-w-[600px]">
          <thead>
            <tr className="border-b border-[#E8E8E4] text-[#6B6D75] text-xs uppercase tracking-wider">
              <th className="py-3 px-4 font-medium w-1/4">NAME</th>
              <th className="py-3 px-4 font-medium w-1/4">PRICE PER YEAR (NET OF VAT)</th>
              <th className="py-3 px-4 font-medium w-1/3">VISITS INCLUDED</th>
              <th className="py-3 px-4 font-medium">ACTIVE</th>
              <th className="py-3 px-4 font-medium text-right"></th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#E8E8E4]">
            {plans.length === 0 && (
              <tr>
                <td colSpan={5} className="py-8 px-4 text-center text-sm text-[#6B6D75]">
                  No plans yet.
                </td>
              </tr>
            )}
            {plans.map((plan) => {
              const isEditing = editingId === plan._id;

              if (isEditing) {
                return (
                  <tr key={plan._id} className="bg-[#F8F9FA]/60">
                    <td colSpan={5} className="py-3 px-4">
                      <ReuseableForm form={editForm} onSubmit={handleSaveEdit}>
                        <div className="flex flex-wrap items-start gap-4">
                          <div className="w-48">
                            <FormInput
                              control={editForm.control}
                              name="name"
                              label="Name"
                              placeholder="Plan Name"
                              inputClassName="h-9"
                            />
                          </div>
                          <div className="w-36">
                            <FormInput
                              control={editForm.control}
                              name="annualPrice"
                              label="Price per year"
                              placeholder="Price"
                              inputClassName="h-9"
                            />
                          </div>
                          <div className="w-44">
                            <FormInput
                              control={editForm.control}
                              name="instalmentPrice"
                              label="Price in instalments (net of VAT)"
                              placeholder="Empty = no instalments"
                              inputClassName="h-9"
                            />
                          </div>
                          <div className="w-32">
                            <FormInput
                              control={editForm.control}
                              name="visitsPerYear"
                              type="number"
                              label="Visits per year"
                              placeholder="Visits/year"
                              inputClassName="h-9"
                            />
                          </div>
                          <div className="w-40">
                            <FormSelect
                              control={editForm.control}
                              name="visitFrequency"
                              label="Visit frequency"
                              placeholder="Frequency"
                              triggerClassName="h-9 bg-white"
                            >
                              {VISIT_FREQUENCIES.map((f) => (
                                <SelectItem key={f.value} value={f.value}>
                                  {f.label}
                                </SelectItem>
                              ))}
                            </FormSelect>
                          </div>
                          <div className="flex items-center gap-2 pt-7">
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
                <tr key={plan._id} className="hover:bg-[#F9FAFB]/50 transition-colors">
                  <td className="py-4 px-4 font-semibold text-[#101828]">
                    {plan.name}
                    {plan.tagline && <div className="text-xs font-normal text-[#6B6D75]">«{plan.tagline}»</div>}
                  </td>
                  <td className="py-4 px-4 text-[#101828]">
                    <div className="whitespace-nowrap">{money(plan.annualPrice)}</div>
                    <span className="block whitespace-nowrap text-xs text-[#6B6D75]" translate="no">
                      {plan.instalmentPrice && plan.instalmentPrice > 0 ? `instalments ${money(plan.instalmentPrice)}` : 'instalments —'}
                    </span>
                  </td>
                  <td className="py-4 px-4 text-[#101828]">
                    {plan.visitsPerYear} visits/year ·{' '}
                    {VISIT_FREQUENCIES.find((f) => f.value === plan.visitFrequency)?.label ??
                      plan.visitFrequency}
                  </td>
                  <td className="py-4 px-4">
                    <Switch
                      checked={plan.active}
                      onCheckedChange={(checked) => handleToggleActive(plan._id, checked)}
                      className="data-[state=checked]:bg-[#1668D6] data-[state=unchecked]:bg-[#E5E7EB]"
                    />
                  </td>
                  <td className="py-4 px-4 text-right whitespace-nowrap">
                    <button
                      onClick={() => setTermsPlan(plan)}
                      className="px-3 py-1 mr-2 text-xs border border-[#E5E7EB] rounded-lg text-[#1F2937] hover:bg-gray-50 font-medium cursor-pointer transition-colors"
                    >
                      Terms and costs
                    </button>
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

      {termsPlan && <PlanTermsModal key={termsPlan._id} plan={termsPlan} onClose={() => setTermsPlan(null)} />}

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
                <label className="block text-xs font-medium text-[#4B5563] mb-1">Name</label>
                <FormInput
                  control={addForm.control}
                  name="name"
                  placeholder="Plan name"
                  className="h-10 bg-[#F8F9FA] border-[#E5E7EB] rounded-lg focus:bg-white"
                />
              </div>
              <div className="w-full sm:w-44">
                <label className="block text-xs font-medium text-[#4B5563] mb-1">
                  Visit frequency
                </label>
                <FormSelect
                  control={addForm.control}
                  name="visitFrequency"
                  placeholder="Frequency"
                  triggerClassName="h-10 bg-[#F8F9FA] border-[#E5E7EB] rounded-lg focus:bg-white"
                >
                  {VISIT_FREQUENCIES.map((f) => (
                    <SelectItem key={f.value} value={f.value}>
                      {f.label}
                    </SelectItem>
                  ))}
                </FormSelect>
              </div>
              <div className="w-full sm:w-36">
                <label className="block text-xs font-medium text-[#4B5563] mb-1">
                  Visits per year
                </label>
                <FormInput
                  control={addForm.control}
                  name="visitsPerYear"
                  type="number"
                  placeholder="e.g. 26"
                  className="h-10 bg-[#F8F9FA] border-[#E5E7EB] rounded-lg focus:bg-white"
                />
              </div>
              <div className="w-full sm:w-40">
                <label className="block text-xs font-medium text-[#4B5563] mb-1">
                  Price per year (net of VAT)
                </label>
                <FormInput
                  control={addForm.control}
                  name="annualPrice"
                  placeholder="0"
                  prefix={<span className="text-sm text-[#6B6D75]">€</span>}
                  inputClassName="h-10 bg-[#F8F9FA] border-[#E5E7EB] rounded-lg focus:bg-white"
                />
              </div>
              <div className="w-full sm:w-48">
                <label className="block text-xs font-medium text-[#4B5563] mb-1">
                  Price in instalments (net of VAT)
                </label>
                <FormInput
                  control={addForm.control}
                  name="instalmentPrice"
                  placeholder="Empty = no instalments"
                  prefix={<span className="text-sm text-[#6B6D75]">€</span>}
                  inputClassName="h-10 bg-[#F8F9FA] border-[#E5E7EB] rounded-lg focus:bg-white"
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
    </div>
  );
}

export default function PlansTab() {
  const { data, isLoading, isError, error, refetch } = useGetPlansQuery();

  if (isLoading) {
    return (
      <div className="h-64">
        <SpinLoader />
      </div>
    );
  }

  if (isError) {
    const message =
      (error as { data?: { error?: { message?: string } } } | undefined)?.data?.error?.message ??
      "We couldn't load the plans.";
    return (
      <div className="bg-white rounded-2xl border border-[#E8E8E4] p-8 text-center">
        <p className="text-sm text-[#344054]">{message}</p>
        <button
          type="button"
          onClick={() => refetch()}
          className="mt-3 text-sm font-medium text-[#1668D6] hover:underline cursor-pointer"
        >
          Try again
        </button>
      </div>
    );
  }

  return <PlansTable plans={data?.data ?? []} />;
}

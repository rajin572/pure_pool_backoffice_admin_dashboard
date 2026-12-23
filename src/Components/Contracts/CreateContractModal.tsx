import { useState } from 'react';
import { useForm } from 'react-hook-form';
import ReusableModal from '@/Components/ui/CustomUi/ReuseableModal';
import { ReuseableForm, FormInput, FormSelect, SelectItem, FormDatePicker, FormTextarea } from '@/Components/ui/CustomUi/ReuseForm/Form';
import { Button } from '@/Components/ui/button';
import { useGetCustomersQuery, useGetCustomerByIdQuery } from '@/redux/features/customers/customersApi';
import { useGetPlansQuery } from '@/redux/features/pricesServices/pricesServicesApi';
import { useCreateContractMutation } from '@/redux/features/contracts/contractsApi';
import tryCatchWrapper from '@/utils/tryCatchWrapper';
import { useGetSettingsQuery } from '@/redux/features/administration/administrationApi';
import { instalmentsOptionLabel } from '@/utils/instalments';
import { TPaymentPlan } from '@/types';
import { toDateOnly } from '@/utils/dateOnly';

export interface CreateContractFormValues {
  customerId: string;
  poolId: string;
  planId: string;
  paymentPlan: TPaymentPlan;
  startDate?: Date;
  signerName: string;
  signerTitle: string;
  notes: string;
}

interface CreateContractModalProps {
  open: boolean;
  onClose: () => void;
}

export default function CreateContractModal({ open, onClose }: CreateContractModalProps) {
  const [createContract, { isLoading }] = useCreateContractMutation();
  const [customerSearch, setCustomerSearch] = useState('');

  const { data: customersData } = useGetCustomersQuery({ search: customerSearch || undefined, limit: 20 }, { skip: !open });
  const customers = customersData?.data ?? [];
  const { data: plansData } = useGetPlansQuery(undefined, { skip: !open });
  const plans = (plansData?.data ?? []).filter((p) => p.active);

  const form = useForm<CreateContractFormValues>({
    defaultValues: { customerId: '', poolId: '', planId: '', paymentPlan: 'SINGLE', signerName: '', signerTitle: '', notes: '' },
  });
  const { control, reset, watch } = form;
  const selectedCustomerId = watch('customerId');
  const selectedPlanId = watch('planId');
  const selectedPaymentPlan = watch('paymentPlan');
  const selectedPlan = plans.find((p) => p._id === selectedPlanId);
  const { data: settingsData } = useGetSettingsQuery(undefined, { skip: !open });
  const instalmentPolicy = settingsData?.meta?.effectivePolicies?.instalmentPolicy;

  const { data: customerDetail } = useGetCustomerByIdQuery(selectedCustomerId, { skip: !selectedCustomerId });
  const pools = customerDetail?.data?.pools ?? [];

  const handleClose = () => {
    reset();
    setCustomerSearch('');
    onClose();
  };

  const handleSubmit = async (values: CreateContractFormValues) => {
    const res = await tryCatchWrapper(
      createContract,
      {
        body: {
          customerId: values.customerId,
          poolId: values.poolId,
          planId: values.planId,
          paymentPlan: values.paymentPlan,
          startsAt: values.startDate ? toDateOnly(values.startDate) : undefined,
          signerName: values.signerName || undefined,
          signerTitle: values.signerTitle || undefined,
          notes: values.notes || undefined,
        },
      },
      { toastLoadingMessage: 'Creating contract...', toastSuccessMessage: 'Contract created — the customer can now sign it' }
    );
    if (res?.success) handleClose();
  };

  return (
    <ReusableModal
      open={open}
      onOpenChange={(v) => !v && handleClose()}
      title="Create New Contract"
      description="Register a service agreement for an existing customer and pool"
      maxWidth="sm:max-w-[600px]"
    >
      <ReuseableForm form={form} onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="text-xs font-medium text-[#6B6D75] block mb-1.5">Customer</label>
          <input
            type="text"
            value={customerSearch}
            onChange={(e) => setCustomerSearch(e.target.value)}
            placeholder="Search customers by name or email..."
            className="w-full h-10 px-3 text-sm rounded-lg bg-[#F4F4F2] border border-[#E8E8E4] text-[#16171A] outline-none mb-2"
          />
          <FormSelect control={control} name="customerId" placeholder="Select a customer" triggerClassName="h-10 text-sm">
            {customers.map((c) => (
              <SelectItem key={c._id} value={c._id}>
                {c.name} — {c.email}
              </SelectItem>
            ))}
          </FormSelect>
        </div>

        <FormSelect
          control={control}
          name="poolId"
          label="Pool"
          placeholder={selectedCustomerId ? 'Select a pool' : 'Select a customer first'}
          disabled={!selectedCustomerId}
          triggerClassName="h-10 text-sm"
        >
          {pools.map((p) => (
            <SelectItem key={p._id} value={p._id}>
              {p.name}
            </SelectItem>
          ))}
        </FormSelect>

        <FormSelect control={control} name="planId" label="Plan" placeholder="Select a plan" triggerClassName="h-10 text-sm">
          {plans.map((p) => (
            <SelectItem key={p._id} value={p._id}>
              {p.name} — €{p.annualPrice.toLocaleString()}/year
            </SelectItem>
          ))}
        </FormSelect>

        <div>
          <FormSelect control={control} name="paymentPlan" label="Payment" triggerClassName="h-10 text-sm">
            <SelectItem value="SINGLE">Single payment</SelectItem>
            <SelectItem value="INSTALMENTS">{instalmentsOptionLabel(instalmentPolicy)}</SelectItem>
          </FormSelect>
          {selectedPaymentPlan === 'INSTALMENTS' && selectedPlan && (
            <p className="text-xs text-[#6B6D75] mt-1.5">
              {(selectedPlan.instalmentPrice ?? 0) > 0
                ? `Uses the instalment price of €${(selectedPlan.instalmentPrice as number).toLocaleString()} (net of VAT).`
                : `${selectedPlan.name} has no instalment price, so its yearly price is split.`}
            </p>
          )}
        </div>

        <FormDatePicker control={control} name="startDate" label="Contract Start Date (optional, defaults to today)" placeholder="Select start date" />

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <FormInput control={control} name="signerName" label="Authorized Signer Name" placeholder="e.g. María González" />
          <FormInput control={control} name="signerTitle" label="Signer Title" placeholder="e.g. Director / Property Owner" />
        </div>

        <FormTextarea control={control} name="notes" label="Internal Notes" placeholder="Access codes, special instructions..." rows={3} />

        <div className="flex justify-end gap-3 pt-4 border-t border-[#E8E8E4]">
          <Button type="button" variant="outline" onClick={handleClose} className="rounded-xl px-5">
            Cancel
          </Button>
          <Button
            type="submit"
            disabled={isLoading || !selectedCustomerId}
            className="bg-[#1668D6] hover:bg-[#1255B0] text-white rounded-xl px-6"
          >
            {isLoading ? 'Creating...' : 'Create Contract'}
          </Button>
        </div>
      </ReuseableForm>
    </ReusableModal>
  );
}

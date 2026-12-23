import { useEffect, useRef } from 'react';
import { useForm } from 'react-hook-form';
import ReusableModal from '@/Components/ui/CustomUi/ReuseableModal';
import { ReuseableForm, FormInput, FormTextarea, FormSelect, SelectItem } from '@/Components/ui/CustomUi/ReuseForm/Form';
import { Button } from '@/Components/ui/button';
import { IContract, TPaymentPlan } from '@/types';
import { useCreateRenewalMutation } from '@/redux/features/contracts/contractsApi';
import { useGetPlansQuery } from '@/redux/features/pricesServices/pricesServicesApi';
import { useGetSettingsQuery } from '@/redux/features/administration/administrationApi';
import tryCatchWrapper from '@/utils/tryCatchWrapper';
import { parseAmount } from '@/utils/parseAmount';
import { instalmentsOptionLabel } from '@/utils/instalments';

const SAME_PLAN = 'SAME';

interface FormValues {
  planId: string;
  paymentPlan: TPaymentPlan;
  total: string;
  visitsIncluded: string;
  terms: string;
}

interface Props {
  contract: IContract | null;
  onClose: () => void;
}

const idOfPlan = (c: IContract) => (c.planId && typeof c.planId === 'object' ? c.planId._id : (c.planId as string | null) || '');

export default function CreateRenewalModal({ contract, onClose }: Props) {
  const [createRenewal, { isLoading }] = useCreateRenewalMutation();
  const form = useForm<FormValues>({ defaultValues: { planId: SAME_PLAN, paymentPlan: 'SINGLE', total: '', visitsIncluded: '', terms: '' } });
  const { control, reset, watch, setValue } = form;

  const { data: plansData } = useGetPlansQuery(undefined, { skip: !contract });
  const plans = (plansData?.data ?? []).filter((p) => p.active);
  const { data: settingsData } = useGetSettingsQuery(undefined, { skip: !contract });
  const instalmentPolicy = settingsData?.meta?.effectivePolicies?.instalmentPolicy;

  const planIdValue = watch('planId');
  const paymentPlan = watch('paymentPlan');
  const chosenPlanId = planIdValue === SAME_PLAN ? (contract ? idOfPlan(contract) : '') : planIdValue;
  const chosenPlan = plans.find((p) => p._id === chosenPlanId);

  useEffect(() => {
    if (contract) {
      reset({
        planId: SAME_PLAN,
        paymentPlan: 'SINGLE',
        total: String(contract.lockedPrice || ''),
        visitsIncluded: contract.visitsIncluded != null ? String(contract.visitsIncluded) : '',
        terms: '',
      });
    } else {
      // Closed: forget the choices, so the next renewal starts from its own contract.
      reset({ planId: SAME_PLAN, paymentPlan: 'SINGLE', total: '', visitsIncluded: '', terms: '' });
    }
  }, [contract, reset]);

  // Picking another plan, or another way to pay, suggests that plan's price with VAT; the office can still edit it.
  const lastPick = useRef('');
  useEffect(() => {
    const key = `${planIdValue}|${paymentPlan}`;
    if (!contract) {
      lastPick.current = '';
      return;
    }
    if (!lastPick.current) {
      lastPick.current = key;
      return;
    }
    if (lastPick.current === key || !chosenPlan) return;
    lastPick.current = key;
    const net = paymentPlan === 'INSTALMENTS' && (chosenPlan.instalmentPrice ?? 0) > 0 ? (chosenPlan.instalmentPrice as number) : chosenPlan.annualPrice;
    setValue('total', (Math.round(net * (1 + (chosenPlan.taxRate ?? 21) / 100) * 100) / 100).toFixed(2));
    setValue('visitsIncluded', String(chosenPlan.visitsPerYear));
  }, [planIdValue, paymentPlan, chosenPlan, contract, setValue]);

  if (!contract) return null;

  const handleSubmit = async (values: FormValues) => {
    const total = parseAmount(values.total);
    if (!(total > 0)) {
      form.setError('total', { message: 'Enter the annual value, e.g. 2640 or 2.640,50' });
      return;
    }
    const res = await tryCatchWrapper(
      createRenewal,
      {
        body: {
          previousContractId: contract._id,
          ...(values.planId !== SAME_PLAN ? { planId: values.planId } : {}),
          paymentPlan: values.paymentPlan,
          total,
          visitsIncluded: values.visitsIncluded ? Number(values.visitsIncluded) : undefined,
          terms: values.terms || undefined,
        },
      },
      { toastLoadingMessage: 'Creating renewal...', toastSuccessMessage: 'Renewal created — sent to the customer to sign' }
    );
    if (res?.success) onClose();
  };

  return (
    <ReusableModal
      open={!!contract}
      onOpenChange={(v) => !v && onClose()}
      title="Create renewal contract"
      description={`Renew ${contract.number || 'this contract'} for another year`}
      maxWidth="sm:max-w-[480px]"
    >
      <ReuseableForm form={form} onSubmit={handleSubmit} className="space-y-4">
        <FormSelect control={control} name="planId" label="Plan" triggerClassName="h-10 text-sm">
          <SelectItem value={SAME_PLAN}>Same plan as before</SelectItem>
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
          {paymentPlan === 'INSTALMENTS' && chosenPlan && !((chosenPlan.instalmentPrice ?? 0) > 0) && (
            <p className="text-xs text-[#6B6D75] mt-1.5">{chosenPlan.name} has no instalment price, so the value below is split as it is.</p>
          )}
        </div>

        <FormInput control={control} name="total" label="Annual value incl. VAT (€)" placeholder="e.g. 2640" />
        <FormInput control={control} name="visitsIncluded" type="number" label="Visits included" placeholder="e.g. 26" />
        <FormTextarea control={control} name="terms" label="Terms (optional)" rows={3} />

        <div className="flex justify-end gap-3 pt-4 border-t border-[#E8E8E4]">
          <Button type="button" variant="outline" onClick={onClose} className="rounded-xl px-5">
            Cancel
          </Button>
          <Button type="submit" disabled={isLoading} className="bg-[#1668D6] hover:bg-[#1255B0] text-white rounded-xl px-6">
            {isLoading ? 'Creating...' : 'Create renewal'}
          </Button>
        </div>
      </ReuseableForm>
    </ReusableModal>
  );
}

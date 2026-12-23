import { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { toast } from 'sonner';
import ReusableModal from '@/Components/ui/CustomUi/ReuseableModal';
import { ReuseableForm, FormInput, FormTextarea } from '@/Components/ui/CustomUi/ReuseForm/Form';
import { Button } from '@/Components/ui/button';
import { IPendingCharge } from '@/types';
import { useReviewPendingChargeMutation } from '@/redux/features/pendingCharges/pendingChargesApi';
import tryCatchWrapper from '@/utils/tryCatchWrapper';
import { parseAmount } from '@/utils/parseAmount';

interface Props {
  charge: IPendingCharge | null;
  onClose: () => void;
}

interface FormValues {
  amount: string;
  notes: string;
}

const poolName = (p: IPendingCharge['poolId']) => (p && typeof p === 'object' ? p.name : '');
const customerName = (p: IPendingCharge['poolId']) => (p && typeof p === 'object' ? p.customerId?.name : undefined);
const euro = (n: number) => `€${n.toFixed(2)}`;
export const CHARGE_KIND_LABEL: Record<string, string> = {
  CHEMICAL_EXCESS: 'Chemicals above the allowance',
  EXTRA_VISIT: 'Extra visit',
  SERVICE: 'Extra service',
  OTHER: 'Other',
};

export default function ReviewPendingChargeModal({ charge, onClose }: Props) {
  const [reviewCharge, { isLoading }] = useReviewPendingChargeMutation();
  const form = useForm<FormValues>({ defaultValues: { amount: '', notes: '' } });
  // A fresh form for every charge: the values of the previous one must never carry over.
  useEffect(() => {
    form.reset({ amount: charge?.amount ? charge.amount.toFixed(2) : '', notes: charge?.notes ?? '' });
  }, [charge?._id]); // eslint-disable-line react-hooks/exhaustive-deps

  if (!charge) return null;

  const handleApprove = async (values: FormValues) => {
    // Typed the Spanish way too ("45,50"); empty keeps the amount the charge already has.
    const amount = values.amount.trim() ? parseAmount(values.amount) : undefined;
    if (amount !== undefined && !(amount > 0)) {
      toast.error(`"${values.amount}" is not a valid amount`);
      return;
    }
    const res = await tryCatchWrapper(
      reviewCharge,
      {
        params: { id: charge._id },
        body: { approve: true, amount, notes: values.notes || undefined },
      },
      { toastLoadingMessage: 'Approving and invoicing...', toastSuccessMessage: 'Charge approved — invoice issued' }
    );
    if (res?.success) onClose();
  };

  const handleWaive = async (values: FormValues) => {
    const res = await tryCatchWrapper(
      reviewCharge,
      { params: { id: charge._id }, body: { approve: false, notes: values.notes || undefined } },
      { toastLoadingMessage: 'Waiving charge...', toastSuccessMessage: 'Charge waived — the customer will not be billed' }
    );
    if (res?.success) onClose();
  };

  return (
    <ReusableModal
      open={!!charge}
      onOpenChange={(open) => !open && onClose()}
      title="Review pending charge"
      description={[poolName(charge.poolId), customerName(charge.poolId)].filter(Boolean).join(' · ')}
      maxWidth="sm:max-w-[520px]"
    >
      <div className="space-y-4">
        <div className="bg-[#F8F9FA] rounded-xl border border-[#E2E4E9] p-4 space-y-2 text-xs">
          <div className="flex items-center justify-between">
            <span className="text-[#6B6D75]">Kind</span>
            <span className="font-semibold text-[#1A1A1E]">{CHARGE_KIND_LABEL[charge.kind] ?? charge.kind.replace('_', ' ')}</span>
          </div>
          {charge.requestId && typeof charge.requestId === 'object' && (
            <div className="flex items-center justify-between gap-4">
              <span className="text-[#6B6D75]">Service request</span>
              <span className="font-medium text-[#1A1A1E] text-right">{charge.requestId.number || 'Request'}</span>
            </div>
          )}
          {charge.visitId && typeof charge.visitId === 'object' && (
            <div className="flex items-center justify-between gap-4">
              <span className="text-[#6B6D75]">Visit</span>
              <span className="font-medium text-[#1A1A1E] text-right">{new Date(charge.visitId.scheduledAt).toLocaleString()}</span>
            </div>
          )}
          {charge.kind === 'SERVICE' && charge.unitPrice != null && (
            <div className="flex items-center justify-between gap-4">
              <span className="text-[#6B6D75]">Price</span>
              <span className="font-medium text-[#1A1A1E] text-right">
                {charge.quantity ?? 1} × {euro(charge.unitPrice)} = {euro(charge.amount ?? 0)} (VAT not included)
              </span>
            </div>
          )}
          {charge.reason && (
            <div className="flex items-center justify-between gap-4">
              <span className="text-[#6B6D75]">{charge.kind === 'SERVICE' ? 'What for' : 'Reason'}</span>
              <span className="font-medium text-[#1A1A1E] text-right">{charge.reason}</span>
            </div>
          )}
          {charge.quantity != null && charge.kind !== 'SERVICE' && (
            <div className="flex items-center justify-between">
              <span className="text-[#6B6D75]">Quantity / allowance</span>
              <span className="font-medium text-[#1A1A1E]">
                {charge.quantity} {charge.unit || ''} {charge.allowance != null ? `(allowance ${charge.allowance})` : ''}
              </span>
            </div>
          )}
        </div>

        <ReuseableForm form={form} onSubmit={handleApprove} className="space-y-4">
          <FormInput
            control={form.control}
            name="amount"
            type="text"
            label="Charge amount (€, VAT not included)"
            placeholder={charge.amount ? String(charge.amount) : 'e.g. 45.00'}
            inputClassName="h-10 text-xs"
          />

          <FormTextarea control={form.control} name="notes" label="Notes (optional)" placeholder="Context for this decision..." rows={2} inputClassName="text-xs" />

          <div className="flex items-center justify-end gap-3 pt-2 border-t border-[#F0F0F2]">
            <Button
              type="button"
              variant="outline"
              onClick={() => form.handleSubmit(handleWaive)()}
              disabled={isLoading}
              className="text-xs font-medium border-[#F0F0F2] text-[#6B6D75] hover:bg-[#F4F4F2] h-9 px-5 rounded-lg cursor-pointer"
            >
              Waive
            </Button>
            <Button type="submit" disabled={isLoading} className="text-xs font-medium bg-[#1668D6] hover:bg-[#1254AD] text-white h-9 px-5 rounded-lg cursor-pointer">
              Approve &amp; invoice
            </Button>
          </div>
        </ReuseableForm>
      </div>
    </ReusableModal>
  );
}

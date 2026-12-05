import { useForm } from 'react-hook-form';
import ReusableModal from '@/Components/ui/CustomUi/ReuseableModal';
import { ReuseableForm, FormInput, FormTextarea } from '@/Components/ui/CustomUi/ReuseForm/Form';
import { Button } from '@/Components/ui/button';
import { IPendingCharge } from '@/types';
import { useReviewPendingChargeMutation } from '@/redux/features/pendingCharges/pendingChargesApi';
import tryCatchWrapper from '@/utils/tryCatchWrapper';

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

export default function ReviewPendingChargeModal({ charge, onClose }: Props) {
  const [reviewCharge, { isLoading }] = useReviewPendingChargeMutation();
  const form = useForm<FormValues>({ defaultValues: { amount: '', notes: '' } });

  if (!charge) return null;

  const handleApprove = async (values: FormValues) => {
    const amount = Number(values.amount);
    const res = await tryCatchWrapper(
      reviewCharge,
      {
        params: { id: charge._id },
        body: { approve: true, amount: Number.isFinite(amount) && amount > 0 ? amount : undefined, notes: values.notes || undefined },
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
            <span className="font-semibold text-[#1A1A1E]">{charge.kind.replace('_', ' ')}</span>
          </div>
          {charge.reason && (
            <div className="flex items-center justify-between gap-4">
              <span className="text-[#6B6D75]">Reason</span>
              <span className="font-medium text-[#1A1A1E] text-right">{charge.reason}</span>
            </div>
          )}
          {charge.quantity != null && (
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
            type="number"
            label="Charge amount (€)"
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

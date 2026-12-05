import { useState } from 'react';
import { useForm } from 'react-hook-form';
import ReusableModal from '@/Components/ui/CustomUi/ReuseableModal';
import { ReuseableForm, FormInput, FormTextarea } from '@/Components/ui/CustomUi/ReuseForm/Form';
import { Button } from '@/Components/ui/button';
import { IPoolCorrection } from '@/types';
import { useReviewPoolCorrectionMutation } from '@/redux/features/pools/poolsApi';
import tryCatchWrapper from '@/utils/tryCatchWrapper';

interface Props {
  correction: IPoolCorrection | null;
  onClose: () => void;
}

interface FormValues {
  priceAdjustmentAmount: string;
  priceAdjustmentDescription: string;
  reason: string;
}

export default function ReviewCorrectionModal({ correction, onClose }: Props) {
  const [reviewCorrection, { isLoading }] = useReviewPoolCorrectionMutation();
  const [wantsPriceAdjustment, setWantsPriceAdjustment] = useState(false);
  const form = useForm<FormValues>({
    defaultValues: { priceAdjustmentAmount: '', priceAdjustmentDescription: '', reason: '' },
  });

  if (!correction) return null;
  const poolName = correction.poolId && typeof correction.poolId === 'object' ? correction.poolId.name : '';
  const customerName =
    correction.poolId && typeof correction.poolId === 'object' ? correction.poolId.customerId?.name : undefined;

  const handleApprove = async (values: FormValues) => {
    const amount = Number(values.priceAdjustmentAmount);
    const res = await tryCatchWrapper(
      reviewCorrection,
      {
        params: { id: correction._id },
        body: {
          approve: true,
          priceAdjustment:
            wantsPriceAdjustment && amount > 0
              ? { amount, description: values.priceAdjustmentDescription || undefined }
              : undefined,
        },
      },
      { toastLoadingMessage: 'Approving...', toastSuccessMessage: 'Correction approved' }
    );
    if (res?.success) onClose();
  };

  const handleReject = async (values: FormValues) => {
    const res = await tryCatchWrapper(
      reviewCorrection,
      { params: { id: correction._id }, body: { approve: false, reason: values.reason || undefined } },
      { toastLoadingMessage: 'Rejecting...', toastSuccessMessage: 'Correction rejected' }
    );
    if (res?.success) onClose();
  };

  return (
    <ReusableModal
      open={!!correction}
      onOpenChange={(open) => !open && onClose()}
      title="Review pool correction"
      description={[poolName, customerName].filter(Boolean).join(' · ')}
      maxWidth="sm:max-w-[560px]"
    >
      <div className="space-y-4">
        <div className="bg-[#F8F9FA] rounded-xl border border-[#E2E4E9] divide-y divide-[#E2E4E9]">
          {correction.changes.map((c) => (
            <div key={c.field} className="px-4 py-3 flex items-center justify-between gap-4 text-xs">
              <span className="font-semibold text-[#1A1A1E] capitalize">{c.field}</span>
              <span className="text-[#6B6D75]">
                {String(c.oldValue ?? '—')} <span className="text-[#C77A0A]">→</span>{' '}
                <span className="text-[#1A1A1E] font-medium">{String(c.newValue ?? '—')}</span>
              </span>
            </div>
          ))}
        </div>

        <ReuseableForm form={form} onSubmit={handleApprove} className="space-y-4">
          <label className="flex items-center gap-2 text-xs text-[#1A1A1E] cursor-pointer">
            <input
              type="checkbox"
              checked={wantsPriceAdjustment}
              onChange={(e) => setWantsPriceAdjustment(e.target.checked)}
              className="accent-[#1668D6] size-3.5 cursor-pointer"
            />
            Send a price adjustment quote to the customer when approving
          </label>

          {wantsPriceAdjustment && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <FormInput
                control={form.control}
                name="priceAdjustmentAmount"
                type="number"
                label="Amount (€)"
                placeholder="e.g. 120"
                inputClassName="h-10 text-xs"
              />
              <FormInput
                control={form.control}
                name="priceAdjustmentDescription"
                label="Description"
                placeholder="Optional"
                inputClassName="h-10 text-xs"
              />
            </div>
          )}

          <FormTextarea
            control={form.control}
            name="reason"
            label="Reason (shown to the requester if rejected)"
            placeholder="Optional"
            rows={2}
            inputClassName="text-xs"
          />

          <div className="flex items-center justify-end gap-3 pt-2 border-t border-[#F0F0F2]">
            <Button
              type="button"
              variant="outline"
              onClick={() => form.handleSubmit(handleReject)()}
              disabled={isLoading}
              className="text-xs font-medium border-[#FDECEC] text-[#D6493C] hover:bg-[#FDECEC]/40 h-9 px-5 rounded-lg cursor-pointer"
            >
              Reject
            </Button>
            <Button
              type="submit"
              disabled={isLoading}
              className="text-xs font-medium bg-[#1668D6] hover:bg-[#1254AD] text-white h-9 px-5 rounded-lg cursor-pointer"
            >
              Approve
            </Button>
          </div>
        </ReuseableForm>
      </div>
    </ReusableModal>
  );
}

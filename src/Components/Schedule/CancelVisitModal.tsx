import { useForm } from 'react-hook-form';
import ReusableModal from '@/Components/ui/CustomUi/ReuseableModal';
import { FormInput, ReuseableForm } from '@/Components/ui/CustomUi/ReuseForm/Form';
import { IVisit, TCancelReasonCode } from '@/types';
import { nameOf } from './visitHelpers';
import { useUpdateVisitStatusMutation } from '@/redux/features/visits/visitsApi';
import tryCatchWrapper from '@/utils/tryCatchWrapper';

interface Props {
  visit: IVisit;
  onClose: () => void;
  open: boolean;
}

interface CancelVisitFormValues {
  reasonCode: TCancelReasonCode;
  notes: string;
}

const CANCEL_REASONS: { code: TCancelReasonCode; label: string }[] = [
  { code: 'CUSTOMER_REQUESTED', label: 'Customer requested' },
  { code: 'NO_LONGER_NEEDED', label: 'No longer needed' },
  { code: 'RESCHEDULING', label: 'Rescheduling for another day' },
  { code: 'OTHER', label: 'Other' },
];

export default function CancelVisitModal({ visit, onClose, open }: Props) {
  const [updateStatus, { isLoading }] = useUpdateVisitStatusMutation();

  const form = useForm<CancelVisitFormValues>({ defaultValues: { reasonCode: 'CUSTOMER_REQUESTED', notes: '' } });
  const { control, watch, setValue } = form;
  const reasonCode = watch('reasonCode');

  const handleCancelVisit = async (values: CancelVisitFormValues) => {
    const res = await tryCatchWrapper(
      updateStatus,
      { params: { id: visit._id }, body: { status: 'CANCELLED', reasonCode: values.reasonCode, reason: values.notes || undefined } },
      { toastLoadingMessage: 'Cancelling visit...', toastSuccessMessage: 'Visit cancelled — the customer has been notified' }
    );
    if (res?.success) onClose();
  };

  const footer = (
    <div className="flex w-full gap-3 justify-end">
      <button
        type="button"
        onClick={onClose}
        disabled={isLoading}
        className="text-sm font-medium px-4 rounded-lg transition-colors cursor-pointer"
        style={{ height: 40, backgroundColor: '#F4F4F2', color: '#3A3B40' }}
      >
        Keep visit
      </button>
      <button
        type="submit"
        form="cancel-visit-form"
        disabled={isLoading}
        className="text-sm font-medium px-5 rounded-lg transition-colors cursor-pointer text-white"
        style={{ height: 40, backgroundColor: '#D6493C' }}
      >
        {isLoading ? 'Cancelling...' : 'Cancel visit'}
      </button>
    </div>
  );

  return (
    <ReusableModal title="Cancel this visit?" open={open} onOpenChange={(v) => !v && onClose()} maxWidth="sm:max-w-[420px]" footer={footer}>
      <ReuseableForm form={form} onSubmit={handleCancelVisit} id="cancel-visit-form">
        <div className="-mx-5 -mt-3 space-y-4">
          <div className="px-5">
            <div className="text-sm" style={{ color: '#9A9CA3' }}>
              {nameOf(visit.customerId)} · {nameOf(visit.poolId)}
            </div>
            <div className="text-sm" style={{ color: '#9A9CA3' }}>
              {new Date(visit.scheduledAt).toLocaleDateString()} at {new Date(visit.scheduledAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
            </div>
          </div>

          <div className="px-5 space-y-4">
            <p className="text-sm leading-relaxed" style={{ color: '#3A3B40' }}>
              This visit will be removed from the schedule. The customer will be notified.
            </p>

            <div>
              <label className="block text-sm font-medium mb-2.5" style={{ color: '#16171A' }}>
                Why is it being cancelled?
              </label>
              <div className="space-y-2.5">
                {CANCEL_REASONS.map((r) => (
                  <label key={r.code} className="flex items-center gap-2.5 cursor-pointer text-sm" style={{ color: '#3A3B40' }}>
                    <input
                      type="radio"
                      name="cancelReason"
                      value={r.code}
                      checked={reasonCode === r.code}
                      onChange={() => setValue('reasonCode', r.code)}
                      className="w-4 h-4 text-blue-600 accent-blue-600 cursor-pointer"
                    />
                    <span>{r.label}</span>
                  </label>
                ))}
              </div>
            </div>

            <FormInput
              control={control}
              name="notes"
              label={
                <span className="text-sm font-medium text-[#6B6D75]">
                  Notes <span className="font-normal text-xs text-[#9A9CA3]">(optional)</span>
                </span>
              }
              placeholder="Any additional context..."
              inputClassName="w-full h-10 px-3 text-sm rounded-lg bg-white border border-[#E8E8E4] text-[#16171A] focus-visible:ring-0 focus-visible:border-[#1668D6] shadow-none py-1!"
            />
          </div>
        </div>
      </ReuseableForm>
    </ReusableModal>
  );
}

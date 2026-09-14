import { useState } from 'react';
import { useForm } from 'react-hook-form';
import ReusableModal from '@/Components/ui/CustomUi/ReuseableModal';
import { FormInput, ReuseableForm } from '@/Components/ui/CustomUi/ReuseForm/Form';
import { Visit } from './ScheduleData';

interface Props {
  visit: Visit;
  techName: string;
  onClose: () => void;
  open: boolean;
  onConfirmCancel?: () => void;
}

interface CancelVisitFormValues {
  reason: string;
  notes: string;
}

const CANCEL_REASONS = [
  'Customer requested',
  'No longer needed',
  'Rescheduling for another day',
  'Other',
];

export default function CancelVisitModal({ visit, techName, onClose, open, onConfirmCancel }: Props) {
  const [confirmed, setConfirmed] = useState(false);

  const form = useForm<CancelVisitFormValues>({
    defaultValues: {
      reason: 'Customer requested',
      notes: '',
    },
  });

  const { control, watch, setValue } = form;
  const reason = watch('reason');

  // TODO: wire to useDeleteScheduleMutation once the endpoint exists.
  /*
  import { useDeleteScheduleMutation } from '@/redux/features/schedule/scheduleApi';
  import tryCatchWrapper from '@/utils/tryCatchWrapper';
  */

  const handleCancelVisit = async () => {
    // TODO: wire to useDeleteScheduleMutation once the endpoint exists:
    /*
    await tryCatchWrapper(
      deleteSchedule,
      String(visit.id),
      { toastLoadingMessage: 'Cancelling visit...', toastSuccessMessage: 'Visit cancelled successfully' }
    );
    */
    onConfirmCancel?.();
    setConfirmed(true);
  };

  if (confirmed) {
    return (
      <ReusableModal title="" open={open} onOpenChange={(val) => !val && onClose()} maxWidth="sm:max-w-[400px]">
        <div className="flex flex-col items-center justify-center py-6">
          <div className="w-12 h-12 rounded-full flex items-center justify-center mb-4" style={{ backgroundColor: '#FDEEEC', color: '#D6493C' }}>
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
              <path d="M6 18L18 6M6 6l12 12" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </div>
          <div className="text-base font-semibold mb-1 text-center" style={{ color: '#16171A' }}>Visit cancelled</div>
          <div className="text-sm text-center mb-6" style={{ color: '#6B6D75' }}>
            The visit for {visit.customer} has been cancelled.
          </div>
          <button onClick={onClose} className="w-full text-sm font-medium rounded-lg h-10 cursor-pointer" style={{ backgroundColor: '#1668D6', color: '#fff' }}>
            Done
          </button>
        </div>
      </ReusableModal>
    );
  }

  const footer = (
    <div className="flex w-full gap-3 justify-end">
      <button
        type="button"
        onClick={onClose}
        className="text-sm font-medium px-4 rounded-lg transition-colors cursor-pointer"
        style={{ height: 40, backgroundColor: '#F4F4F2', color: '#3A3B40' }}
        onMouseEnter={(e) => (e.currentTarget.style.backgroundColor = '#E8E8E4')}
        onMouseLeave={(e) => (e.currentTarget.style.backgroundColor = '#F4F4F2')}
      >
        Keep visit
      </button>
      <button
        type="submit"
        form="cancel-visit-form"
        className="text-sm font-medium px-5 rounded-lg transition-colors cursor-pointer text-white"
        style={{ height: 40, backgroundColor: '#D6493C' }}
        onMouseEnter={(e) => (e.currentTarget.style.backgroundColor = '#C13B2F')}
        onMouseLeave={(e) => (e.currentTarget.style.backgroundColor = '#D6493C')}
      >
        Cancel visit
      </button>
    </div>
  );

  return (
    <ReusableModal
      title="Cancel this visit?"
      open={open}
      onOpenChange={(val) => !val && onClose()}
      maxWidth="sm:max-w-[420px]"
      footer={footer}
    >
      <ReuseableForm form={form} onSubmit={handleCancelVisit} id="cancel-visit-form">
        <div className="-mx-5 -mt-3 space-y-4">
          {/* Header Details */}
          <div className="px-5">
            <div className="text-sm" style={{ color: '#9A9CA3' }}>
              {visit.customer} · {visit.pool}
            </div>
            <div className="text-sm" style={{ color: '#9A9CA3' }}>
              Today, {visit.time} · {techName}
            </div>
          </div>

          <div className="px-5 space-y-4">
            {/* Informational text */}
            <p className="text-sm leading-relaxed" style={{ color: '#3A3B40' }}>
              This visit will be removed from {techName}'s schedule. The customer will be notified.
            </p>

            {/* Cancel Reason Radio Options */}
            <div>
              <label className="block text-sm font-medium mb-2.5" style={{ color: '#16171A' }}>
                Why is it being cancelled?
              </label>
              <div className="space-y-2.5">
                {CANCEL_REASONS.map((r) => (
                  <label key={r} className="flex items-center gap-2.5 cursor-pointer text-sm" style={{ color: '#3A3B40' }}>
                    <input
                      type="radio"
                      name="cancelReason"
                      value={r}
                      checked={reason === r}
                      onChange={() => setValue('reason', r)}
                      className="w-4 h-4 text-blue-600 accent-blue-600 cursor-pointer"
                    />
                    <span>{r}</span>
                  </label>
                ))}
              </div>
            </div>

            {/* Notes Input */}
            <div>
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
        </div>
      </ReuseableForm>
    </ReusableModal>
  );
}

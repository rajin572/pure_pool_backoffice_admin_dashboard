import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { zodResolver } from '@hookform/resolvers/zod';
import ReusableModal from '@/Components/ui/CustomUi/ReuseableModal';
import { IVisit } from '@/types';
import { nameOf } from './visitHelpers';
import { FormDatePicker, FormTimePicker, ReuseableForm } from '@/Components/ui/CustomUi/ReuseForm/Form';
import { useRescheduleVisitMutation } from '@/redux/features/visits/visitsApi';
import tryCatchWrapper from '@/utils/tryCatchWrapper';

interface Props {
  visit: IVisit;
  onClose: () => void;
  open: boolean;
}

const schema = z.object({
  newDate: z.date({ error: 'Date is required.' }),
  newTime: z.date({ error: 'Time is required.' }),
});

type FormValues = z.infer<typeof schema>;

const combine = (date: Date, time: Date) => {
  const d = new Date(date);
  d.setHours(time.getHours(), time.getMinutes(), 0, 0);
  return d;
};

export default function ChangeVisitTimeModal({ visit, onClose, open }: Props) {
  const [conflict, setConflict] = useState<string | null>(null);
  const [reschedule, { isLoading }] = useRescheduleVisitMutation();

  const scheduledAt = new Date(visit.scheduledAt);
  const form = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: { newDate: scheduledAt, newTime: scheduledAt },
  });
  const { control } = form;

  const handleClose = () => {
    setConflict(null);
    onClose();
  };

  const submit = async (values: FormValues, force = false) => {
    const scheduledAtIso = combine(values.newDate, values.newTime).toISOString();
    const res = await tryCatchWrapper(
      reschedule,
      { params: { id: visit._id }, body: { scheduledAt: scheduledAtIso, force } },
      { toastLoadingMessage: 'Updating visit time...', toastSuccessMessage: 'Visit time updated' }
    );
    if (res?.success) {
      handleClose();
      return;
    }
    if (res?.code === 'VISIT_CONFLICT') {
      setConflict(res.message || 'This technician may already have a visit near that time.');
    }
  };

  const onSubmit = (values: FormValues) => submit(values, false);
  const handleForceSave = () => submit(form.getValues(), true);

  const footer = (
    <div className="flex w-full gap-3 justify-end">
      <button
        onClick={handleClose}
        disabled={isLoading}
        className="text-sm font-medium px-4 rounded-lg transition-colors cursor-pointer"
        style={{ height: 40, backgroundColor: '#F4F4F2', color: '#3A3B40' }}
      >
        Cancel
      </button>
      {conflict ? (
        <button
          onClick={handleForceSave}
          disabled={isLoading}
          className="text-sm font-medium px-5 rounded-lg transition-colors cursor-pointer"
          style={{ height: 40, backgroundColor: '#C77A0A', color: '#ffffff' }}
        >
          {isLoading ? 'Saving...' : 'Save anyway'}
        </button>
      ) : (
        <button
          type="submit"
          form="change-visit-time-form"
          disabled={isLoading}
          className="text-sm font-medium px-5 rounded-lg transition-colors cursor-pointer"
          style={{ height: 40, backgroundColor: '#1668D6', color: '#ffffff' }}
        >
          {isLoading ? 'Saving...' : 'Save new time'}
        </button>
      )}
    </div>
  );

  return (
    <ReusableModal title="Change visit time" open={open} onOpenChange={(v) => !v && handleClose()} maxWidth="sm:max-w-[420px]" footer={footer}>
      <ReuseableForm form={form} onSubmit={onSubmit} id="change-visit-time-form">
        <div className="-mx-5 -mt-3 space-y-4">
          <div className="px-5">
            <div className="text-sm" style={{ color: '#9A9CA3' }}>
              {nameOf(visit.customerId)} · {nameOf(visit.poolId)}
            </div>
            <div className="text-sm" style={{ color: '#9A9CA3' }}>
              Currently: {scheduledAt.toLocaleDateString()} at {scheduledAt.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
            </div>
          </div>

          <div className="px-5 space-y-4">
            <div className="flex flex-col gap-4 [&_.text-sm.font-medium]:mb-0">
              <FormDatePicker control={control} name="newDate" label="New date" placeholder="Select a date" />
              <div className="[&>div>div]:!w-full [&_button]:!w-full">
                <FormTimePicker control={control} name="newTime" label="New time" placeholder="Select a time" />
              </div>
            </div>

            {conflict && (
              <div className="flex items-start gap-2 px-3 py-3 rounded-lg mt-2" style={{ backgroundColor: '#FDF6EA', border: '1px solid #F6DFB5' }}>
                <svg width="14" height="14" viewBox="0 0 14 14" fill="none" className="flex-shrink-0 mt-0.5">
                  <path d="M7 2V8M7 10.5V11" stroke="#C77A0A" strokeWidth="1.4" strokeLinecap="round" />
                  <circle cx="7" cy="7" r="6" stroke="#C77A0A" strokeWidth="1.2" />
                </svg>
                <span className="text-xs" style={{ color: '#C77A0A' }}>{conflict} You can still save anyway.</span>
              </div>
            )}
          </div>
        </div>
      </ReuseableForm>
    </ReusableModal>
  );
}

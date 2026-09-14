import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { zodResolver } from '@hookform/resolvers/zod';
import ReusableModal from '@/Components/ui/CustomUi/ReuseableModal';
import { Visit } from './ScheduleData';
import { FormDatePicker, FormTimePicker, ReuseableForm } from '@/Components/ui/CustomUi/ReuseForm/Form';

interface Props {
  visit: Visit;
  techName: string;
  onClose: () => void;
  open: boolean;
}

const schema = z.object({
  newDate: z.date({
    error: "Date is required.",
  }),
  newTime: z.date({
    error: "Time is required.",
  }),
});

type FormValues = z.infer<typeof schema>;

export default function ChangeVisitTimeModal({ visit, techName, onClose, open }: Props) {
  const [confirmed, setConfirmed] = useState(false);

  const form = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: {
      newDate: new Date(),
    },
  });

  const { control } = form;

  // TODO: wire to useUpdateScheduleMutation once the endpoint exists.
  /*
  import { useUpdateScheduleMutation } from '@/redux/features/schedule/scheduleApi';
  import tryCatchWrapper from '@/utils/tryCatchWrapper';
  */

  const onSubmit = async () => {
    // TODO: wire to useUpdateScheduleMutation once the endpoint exists:
    /*
    await tryCatchWrapper(
      updateSchedule,
      {
        id: String(visit.id),
        data: {
          time: '14:00',
        },
      },
      { toastLoadingMessage: 'Updating visit time...', toastSuccessMessage: 'Visit time updated successfully' }
    );
    */
    setConfirmed(true);
  };

  if (confirmed) {
    return (
      <ReusableModal title="" open={open} onOpenChange={(val) => !val && onClose()} maxWidth="sm:max-w-[400px]">
        <div className="flex flex-col items-center justify-center py-6">
          <div className="w-12 h-12 rounded-full flex items-center justify-center mb-4" style={{ backgroundColor: '#ECFAF4', color: '#0F9F6E' }}>
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none"><path d="M5 13l4 4L19 7" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" /></svg>
          </div>
          <div className="text-base font-semibold mb-1 text-center" style={{ color: '#16171A' }}>Time updated successfully</div>
          <button onClick={onClose} className="w-full mt-6 text-sm font-medium rounded-lg h-10 cursor-pointer" style={{ backgroundColor: '#1668D6', color: '#fff' }}>
            Done
          </button>
        </div>
      </ReusableModal>
    );
  }

  const footer = (
    <div className="flex w-full gap-3 justify-end">
      <button onClick={onClose} className="text-sm font-medium px-4 rounded-lg transition-colors cursor-pointer"
        style={{ height: 40, backgroundColor: '#F4F4F2', color: '#3A3B40' }}
        onMouseEnter={(e) => (e.currentTarget.style.backgroundColor = '#E8E8E4')}
        onMouseLeave={(e) => (e.currentTarget.style.backgroundColor = '#F4F4F2')}>
        Cancel
      </button>
      <button
        type="submit"
        form="change-visit-time-form"
        className="text-sm font-medium px-5 rounded-lg transition-colors cursor-pointer"
        style={{ height: 40, backgroundColor: '#1668D6', color: '#ffffff' }}
        onMouseEnter={(e) => (e.currentTarget.style.backgroundColor = '#0F52AC')}
        onMouseLeave={(e) => (e.currentTarget.style.backgroundColor = '#1668D6')}>
        Save new time
      </button>
    </div>
  );

  return (
    <ReusableModal
      title="Change visit time"
      open={open}
      onOpenChange={(val) => !val && onClose()}
      maxWidth="sm:max-w-[420px]"
      footer={footer}
    >
      <ReuseableForm form={form} onSubmit={onSubmit} id="change-visit-time-form">
        <div className="-mx-5 -mt-3 space-y-4">
          {/* Header Info */}
          <div className="px-5">
            <div className="text-sm" style={{ color: '#9A9CA3' }}>{visit.customer} · {visit.pool}</div>
            <div className="text-sm" style={{ color: '#9A9CA3' }}>Currently: Today, {visit.time}</div>
          </div>

          {/* Form Inputs */}
          <div className="px-5 space-y-4">
            <div className="flex flex-col gap-4 [&_.text-sm.font-medium]:mb-0">
              <FormDatePicker
                control={control}
                name="newDate"
                label="New date"
                placeholder="Select a date"
              />
              <div className="[&>div>div]:!w-full [&_button]:!w-full">
                <FormTimePicker
                  control={control}
                  name="newTime"
                  label="New time"
                  placeholder="Select a time"
                />
              </div>
            </div>

            {/* Warning */}
            <div className="flex items-start gap-2 px-3 py-3 rounded-lg mt-2" style={{ backgroundColor: '#FDF6EA', border: '1px solid #F6DFB5' }}>
              <svg width="14" height="14" viewBox="0 0 14 14" fill="none" className="flex-shrink-0 mt-0.5">
                <path d="M7 2V8M7 10.5V11" stroke="#C77A0A" strokeWidth="1.4" strokeLinecap="round" />
                <circle cx="7" cy="7" r="6" stroke="#C77A0A" strokeWidth="1.2" />
              </svg>
              <span className="text-xs" style={{ color: '#C77A0A' }}>
                {techName.split(' ')[0]} may already have a visit near that time. This is for your awareness — you can still save.
              </span>
            </div>
          </div>
        </div>
      </ReuseableForm>
    </ReusableModal>
  );
}


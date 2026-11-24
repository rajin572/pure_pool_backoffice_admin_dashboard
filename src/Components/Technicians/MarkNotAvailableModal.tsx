import { useForm } from 'react-hook-form';
import ReusableModal from '@/Components/ui/CustomUi/ReuseableModal';
import { ReuseableForm, FormDatePicker } from '@/Components/ui/CustomUi/ReuseForm/Form';
import { Button } from '@/Components/ui/button';
import { AlertCircle } from 'lucide-react';
import { ITechnicianProfile } from '@/types';
import {
  useGetAvailabilityImpactQuery,
  useMarkTechnicianUnavailableMutation,
} from '@/redux/features/technicians/techniciansApi';
import tryCatchWrapper from '@/utils/tryCatchWrapper';

export interface MarkNotAvailableFormValues {
  from?: Date;
  until?: Date;
  reason: 'Sick' | 'Holiday' | 'Training' | 'Other';
  actionOnVisits: 'move_to_others' | 'leave_unassigned';
}

const KIND_MAP = { Sick: 'SICK', Holiday: 'HOLIDAY', Training: 'TRAINING', Other: 'OTHER' } as const;

interface MarkNotAvailableModalProps {
  open: boolean;
  onClose: () => void;
  technician: ITechnicianProfile;
}

export default function MarkNotAvailableModal({ open, onClose, technician }: MarkNotAvailableModalProps) {
  const [markUnavailable, { isLoading }] = useMarkTechnicianUnavailableMutation();

  const form = useForm<MarkNotAvailableFormValues>({
    defaultValues: {
      from: new Date(),
      until: new Date(Date.now() + 2 * 86400000),
      reason: 'Sick',
      actionOnVisits: 'move_to_others',
    },
  });

  const { control, register, watch } = form;
  const currentReason = watch('reason');
  const currentAction = watch('actionOnVisits');
  const fromDate = watch('from');
  const untilDate = watch('until');

  const { data: impactData } = useGetAvailabilityImpactQuery(
    { id: technician._id, from: fromDate?.toISOString(), to: untilDate?.toISOString() },
    { skip: !open }
  );
  const bookedVisits = impactData?.data?.bookedVisits ?? 0;

  const handleSubmit = async (values: MarkNotAvailableFormValues) => {
    if (!values.from || !values.until) return;
    const res = await tryCatchWrapper(
      markUnavailable,
      {
        params: { id: technician._id },
        body: {
          from: values.from.toISOString(),
          to: values.until.toISOString(),
          kind: KIND_MAP[values.reason],
          action: values.actionOnVisits === 'move_to_others' ? 'REASSIGN' : 'LEAVE_UNASSIGNED',
        },
      },
      { toastLoadingMessage: 'Marking as not available...', toastSuccessMessage: 'Technician status updated' }
    );
    if (res?.success) onClose();
  };

  const reasons: Array<'Sick' | 'Holiday' | 'Training' | 'Other'> = ['Sick', 'Holiday', 'Training', 'Other'];

  return (
    <ReusableModal
      open={open}
      onOpenChange={(isOpen) => !isOpen && onClose()}
      title={`Mark ${technician.userId?.name} as not available`}
      maxWidth="sm:max-w-[480px]"
    >
      <ReuseableForm<MarkNotAvailableFormValues> form={form} onSubmit={handleSubmit} className="space-y-5">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <FormDatePicker
            control={control}
            name="from"
            label={<span className="text-xs font-normal text-[#4A4B53]">From</span>}
            formatString="dd/MM/yyyy"
            showIcon={false}
            triggerClassName="h-10 bg-[#F4F4F6] border-0 text-xs text-[#1A1A1E] font-normal rounded-xl px-3.5 shadow-none hover:bg-[#EBEBEF]"
          />
          <FormDatePicker
            control={control}
            name="until"
            label={<span className="text-xs font-normal text-[#4A4B53]">Until</span>}
            formatString="dd/MM/yyyy"
            showIcon={false}
            triggerClassName="h-10 bg-[#F4F4F6] border-0 text-xs text-[#1A1A1E] font-normal rounded-xl px-3.5 shadow-none hover:bg-[#EBEBEF]"
          />
        </div>

        <div className="space-y-2 pt-1">
          <label className="text-xs font-normal text-[#4A4B53] block">Why?</label>
          <div className="flex flex-wrap items-center gap-3 sm:gap-5">
            {reasons.map((r) => (
              <label key={r} className="flex items-center gap-2 text-xs text-[#1A1A1E] cursor-pointer">
                <input
                  type="radio"
                  value={r}
                  {...register('reason')}
                  checked={currentReason === r}
                  className="accent-[#1668D6] size-3.5 cursor-pointer"
                />
                <span>{r}</span>
              </label>
            ))}
          </div>
        </div>

        <div className="bg-[#FFF8E7] border border-[#FDE68A] rounded-xl p-3 flex items-start gap-2.5 text-xs text-[#92400E]">
          <AlertCircle className="size-4 shrink-0 mt-0.5 text-[#D97706]" />
          <span>
            {technician.userId?.name} has <strong className="font-semibold">{bookedVisits} visits</strong> booked
            during this time.
          </span>
        </div>

        <div className="space-y-2.5">
          <label className="text-xs font-normal text-[#4A4B53] block">What should happen to them?</label>
          <div className="space-y-2">
            <label className="flex items-center gap-2 text-xs text-[#1A1A1E] cursor-pointer">
              <input
                type="radio"
                value="move_to_others"
                {...register('actionOnVisits')}
                checked={currentAction === 'move_to_others'}
                className="accent-[#1668D6] size-3.5 cursor-pointer"
              />
              <span className="font-medium text-[#1A1A1E]">Move them to other technicians</span>
              <span className="ml-1 bg-[#E8F1FC] text-[#1668D6] text-[11px] font-medium px-2 py-0.5 rounded-full">
                Suggested
              </span>
            </label>

            <label className="flex items-center gap-2 text-xs text-[#1A1A1E] cursor-pointer">
              <input
                type="radio"
                value="leave_unassigned"
                {...register('actionOnVisits')}
                checked={currentAction === 'leave_unassigned'}
                className="accent-[#1668D6] size-3.5 cursor-pointer"
              />
              <span className="text-[#1A1A1E]">Leave them unassigned for now</span>
            </label>
          </div>
        </div>

        <div className="flex flex-col-reverse sm:flex-row items-center sm:justify-end gap-2 sm:gap-3 pt-3 border-t border-[#F0F0F2]">
          <Button
            type="button"
            onClick={onClose}
            className="w-full sm:w-auto h-9 px-4 rounded-lg text-xs font-medium bg-[#F4F4F6] text-[#4A4B53] hover:bg-[#EAEAEF] border-0 shadow-none cursor-pointer"
          >
            Cancel
          </Button>
          <Button
            type="submit"
            disabled={isLoading}
            className="w-full sm:w-auto h-9 px-5 rounded-lg text-xs font-medium bg-[#1668D6] hover:bg-[#1255B0] text-white shadow-none cursor-pointer"
          >
            {isLoading ? 'Saving...' : 'Confirm'}
          </Button>
        </div>
      </ReuseableForm>
    </ReusableModal>
  );
}

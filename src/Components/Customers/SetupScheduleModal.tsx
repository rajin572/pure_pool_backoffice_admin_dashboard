import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import ReusableModal from '@/Components/ui/CustomUi/ReuseableModal';
import { ReuseableForm, FormSelect, SelectItem } from '@/Components/ui/CustomUi/ReuseForm/Form';
import { Button } from '@/Components/ui/button';
import { ICustomerDetail } from '@/types';
import { AVAILABLE_TECHNICIANS } from './data';
import { cn } from '@/lib/utils';
import { Search } from 'lucide-react';

// TODO: wire to useSetupCustomerScheduleMutation once the endpoint exists:
/*
import { useSetupCustomerScheduleMutation } from '@/redux/features/customers/customersApi';
import tryCatchWrapper from '@/utils/tryCatchWrapper';
*/

interface Props {
  customer: ICustomerDetail;
  open: boolean;
  onClose: () => void;
  onScheduleSaved?: (schedule: any) => void;
}

const scheduleSchema = z.object({
  poolId: z.string().min(1, 'Please select a pool'),
  frequency: z.enum(['Every week', 'Every two weeks']),
  dayOfWeek: z.enum(['Mon', 'Tue', 'Wed', 'Thu', 'Fri']),
  time: z.string().min(1, 'Please select a time'),
  technicianId: z.string().min(1, 'Please select a technician'),
});

type ScheduleFormValues = z.infer<typeof scheduleSchema>;

const DAYS: Array<'Mon' | 'Tue' | 'Wed' | 'Thu' | 'Fri'> = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri'];
const TIME_OPTIONS = ['08:00', '09:00', '10:00', '11:00', '12:00', '13:00', '14:00', '15:00', '16:00', '17:00'];

export default function SetupScheduleModal({ customer, open, onClose, onScheduleSaved }: Props) {
  const [techSearch, setTechSearch] = useState('');

  // TODO: wire to useSetupCustomerScheduleMutation once the endpoint exists:
  /*
  const [setupSchedule] = useSetupCustomerScheduleMutation();
  */

  const defaultPool = customer.pools[0]?.id || 'pool-1';

  const form = useForm<ScheduleFormValues>({
    resolver: zodResolver(scheduleSchema),
    defaultValues: {
      poolId: defaultPool,
      frequency: 'Every week',
      dayOfWeek: 'Wed',
      time: '09:00',
      technicianId: 'tech-1',
    },
  });

  const selectedPool = form.watch('poolId');
  const selectedFreq = form.watch('frequency');
  const selectedDay = form.watch('dayOfWeek');
  const selectedTech = form.watch('technicianId');

  const filteredTechs = AVAILABLE_TECHNICIANS.filter((t) =>
    t.name.toLowerCase().includes(techSearch.toLowerCase()) ||
    t.location.toLowerCase().includes(techSearch.toLowerCase())
  );

  const onSubmit = async (values: ScheduleFormValues) => {
    // TODO: wire to useSetupCustomerScheduleMutation once the endpoint exists:
    /*
    const res = await tryCatchWrapper(
      setupSchedule,
      { customerId: customer.id, ...values },
      {
        toastLoadingMessage: 'Saving schedule...',
        toastSuccessMessage: 'Schedule saved successfully',
      }
    );
    if (res?.success) {
      onClose();
    }
    */
    if (onScheduleSaved) {
      onScheduleSaved(values);
    }
    onClose();
  };

  return (
    <ReusableModal
      open={open}
      onOpenChange={(isOpen) => !isOpen && onClose()}
      title={`Set up ${customer.name}'s regular visits`}
      maxWidth="sm:max-w-[540px]"
    >
      <ReuseableForm form={form} onSubmit={onSubmit} className="space-y-3.5">
        {/* Pool Selection */}
        <div>
          <label className="block text-xs font-medium text-[#6B6D75] mb-1.5">Pool</label>
          <div className="space-y-1.5">
            {customer.pools.map((p) => {
              const isSelected = selectedPool === p.id;
              return (
                <div
                  key={p.id}
                  onClick={() => form.setValue('poolId', p.id, { shouldValidate: true })}
                  className={cn(
                    'p-2.5 rounded-lg border text-left cursor-pointer transition-all',
                    isSelected
                      ? 'border-[#1668D6] bg-[#F0F5FD]/40 shadow-xs'
                      : 'border-[#E2E4E9] bg-white hover:border-gray-300'
                  )}
                >
                  <div className="text-xs font-semibold text-[#1A1A1E]">{p.name}</div>
                  <div className="text-[11px] text-[#6B6D75] mt-0.5">{p.address}</div>
                </div>
              );
            })}
          </div>
        </div>

        {/* How often? */}
        <div>
          <label className="block text-xs font-medium text-[#6B6D75] mb-1.5">How often?</label>
          <div className="grid grid-cols-2 gap-2">
            {(['Every week', 'Every two weeks'] as const).map((freq) => {
              const isSelected = selectedFreq === freq;
              return (
                <button
                  type="button"
                  key={freq}
                  onClick={() => form.setValue('frequency', freq, { shouldValidate: true })}
                  className={cn(
                    'py-2 px-3 text-xs font-medium rounded-lg border transition-all cursor-pointer text-center',
                    isSelected
                      ? 'border-[#1668D6] text-[#1668D6] bg-[#F0F5FD]'
                      : 'border-[#E2E4E9] text-[#1A1A1E] bg-white hover:bg-gray-50'
                  )}
                >
                  {freq}
                </button>
              );
            })}
          </div>
        </div>

        {/* Which day? */}
        <div>
          <label className="block text-xs font-medium text-[#6B6D75] mb-1.5">Which day?</label>
          <div className="grid grid-cols-5 gap-1.5">
            {DAYS.map((day) => {
              const isSelected = selectedDay === day;
              return (
                <button
                  type="button"
                  key={day}
                  onClick={() => form.setValue('dayOfWeek', day, { shouldValidate: true })}
                  className={cn(
                    'py-1.5 px-1 text-xs font-medium rounded-lg border transition-all cursor-pointer text-center truncate min-w-0',
                    isSelected
                      ? 'border-[#1668D6] text-[#1668D6] bg-[#F0F5FD]'
                      : 'border-[#E2E4E9] text-[#1A1A1E] bg-white hover:bg-gray-50'
                  )}
                >
                  {day}
                </button>
              );
            })}
          </div>
        </div>

        {/* What time? */}
        <div>
          <label className="block text-xs font-medium text-[#6B6D75] mb-1.5">What time?</label>
          <FormSelect control={form.control} name="time" placeholder="Select time">
            {TIME_OPTIONS.map((t) => (
              <SelectItem key={t} value={t}>
                {t}
              </SelectItem>
            ))}
          </FormSelect>
        </div>

        {/* Who goes? */}
        <div>
          <label className="block text-xs font-medium text-[#6B6D75] mb-1.5">Who goes?</label>
          <div className="relative mb-2">
            <Search className="absolute left-3 top-2.5 size-4 text-[#8C8E96]" />
            <input
              type="text"
              value={techSearch}
              onChange={(e) => setTechSearch(e.target.value)}
              placeholder="Search technicians..."
              className="w-full pl-9 pr-3 py-1.5 text-xs border border-[#E2E4E9] rounded-lg focus:outline-none focus:border-[#1668D6] bg-white"
            />
          </div>

          <div className="space-y-1.5 max-h-32 overflow-y-auto pr-1">
            {filteredTechs.map((tech) => {
              const isSelected = selectedTech === tech.id;
              return (
                <div
                  key={tech.id}
                  onClick={() => form.setValue('technicianId', tech.id, { shouldValidate: true })}
                  className={cn(
                    'p-2 rounded-lg border text-left cursor-pointer transition-all',
                    isSelected
                      ? 'border-[#1668D6] bg-[#F0F5FD]/40'
                      : 'border-[#E2E4E9] bg-white hover:border-gray-300'
                  )}
                >
                  <div className="text-xs font-semibold text-[#1A1A1E]">{tech.name}</div>
                  <div className="text-[11px] text-[#6B6D75] mt-0.5">{tech.location}</div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Modal Actions */}
        <div className="flex flex-col-reverse sm:flex-row items-center sm:justify-end gap-2 sm:gap-3 pt-3 border-t border-[#E2E4E9]">
          <Button
            type="button"
            variant="ghost"
            onClick={onClose}
            className="w-full sm:w-auto text-xs text-[#6B6D75] hover:text-[#1A1A1E] px-4 py-2 h-auto"
          >
            Cancel
          </Button>
          <Button
            type="submit"
            className="w-full sm:w-auto bg-[#1668D6] hover:bg-[#1254AD] text-white text-xs px-5 py-2 h-auto rounded-lg shadow-xs cursor-pointer"
          >
            Save schedule
          </Button>
        </div>
      </ReuseableForm>
    </ReusableModal>
  );
}

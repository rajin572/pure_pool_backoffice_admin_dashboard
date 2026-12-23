import { useState } from 'react';
import { toast } from 'sonner';
import { format } from 'date-fns';
import { useForm } from 'react-hook-form';
import ReusableModal from '@/Components/ui/CustomUi/ReuseableModal';
import {
  FormDatePicker,
  FormTimePicker,
  ReuseableForm,
} from '@/Components/ui/CustomUi/ReuseForm/Form';
import ReuseSearchInput from '@/Components/ui/CustomUi/ReuseForm/ReuseSearchInput';
import SpinLoader from '@/Components/ui/CustomUi/SpinLoader';
import { Button } from '@/Components/ui/button';
import { cn } from '@/lib/utils';
import { IServiceRequest, ITechnicianSuggestion } from '@/types';
import { nameOf } from '../Schedule/visitHelpers';
import { useGetTechnicianSuggestionsQuery } from '@/redux/features/visits/visitsApi';
import { useAssignRequestMutation } from '@/redux/features/requests/requestsApi';
import tryCatchWrapper from '@/utils/tryCatchWrapper';

interface Props {
  request: IServiceRequest;
  onClose: () => void;
  open: boolean;
}

const idOf = (v: { _id: string } | string | null | undefined) => (v && typeof v === 'object' ? v._id : v || '');

function techWarning(tech: ITechnicianSuggestion): string | null {
  if (!tech.available) return tech.reason;
  if (tech.outsideShift) return `${tech.name.split(' ')[0]} is off shift at this time. Call before you send this job.`;
  if (!tech.load.hasRoom) return `${tech.name.split(' ')[0]} is already at daily capacity.`;
  if (tech.distanceKm != null && tech.distanceKm >= 20) return `${tech.name.split(' ')[0]} is ${tech.distanceKm} km away from this job.`;
  return null;
}

interface AssignJobFormValues {
  selectedDate: Date;
  selectedTimeDate: Date;
}

const isSameDay = (a: Date, b: Date) => a.toDateString() === b.toDateString();

export default function AssignJobModal({ request, onClose, open }: Props) {
  const poolId = idOf(request.poolId);
  const [search, setSearch] = useState('');
  const [selectedId, setSelectedId] = useState<string | 'AUTO' | null>(null);

  const form = useForm<AssignJobFormValues>({
    defaultValues: {
      selectedDate: new Date(),
      selectedTimeDate: (() => {
        const d = new Date();
        d.setHours(9, 0, 0, 0);
        return d;
      })(),
    },
  });

  const { control, watch, setValue } = form;
  const selectedDate = watch('selectedDate');
  const selectedTimeDate = watch('selectedTimeDate');

  const today = new Date();
  const tomorrow = new Date();
  tomorrow.setDate(tomorrow.getDate() + 1);
  const day: 'Today' | 'Tomorrow' | 'Custom' = isSameDay(selectedDate, today)
    ? 'Today'
    : isSameDay(selectedDate, tomorrow)
      ? 'Tomorrow'
      : 'Custom';

  const scheduledAt = (() => {
    const d = new Date(selectedDate);
    d.setHours(selectedTimeDate.getHours(), selectedTimeDate.getMinutes(), 0, 0);
    return d;
  })();

  // An emergency may go to someone who is off shift; every other job stays inside working hours.
  const emergency = request.kind === 'EMERGENCY' || request.urgency === 'EMERGENCY';
  const { data, isFetching } = useGetTechnicianSuggestionsQuery(
    { poolId, scheduledAt: scheduledAt.toISOString(), durationMinutes: 60, ...(emergency ? { emergency } : {}) },
    { skip: !open || !poolId },
  );
  const [assignRequest, { isLoading }] = useAssignRequestMutation();

  const all = data?.data ?? [];
  const filtered = all.filter(
    (t) => t.name.toLowerCase().includes(search.toLowerCase()) || (t.area || '').toLowerCase().includes(search.toLowerCase()),
  );
  const suggested = filtered.find((t) => t.suggested);
  const others = filtered.filter((t) => !t.suggested);
  const selectedTech = all.find((t) => t.technicianId === selectedId);
  const warning = selectedTech ? techWarning(selectedTech) : null;

  const handleClose = () => {
    setSearch('');
    setSelectedId(null);
    onClose();
  };

  const handleSubmit = async () => {
    if (!selectedId) return;
    const res = await tryCatchWrapper(
      assignRequest,
      {
        params: { id: request._id },
        body: {
          scheduledAt: scheduledAt.toISOString(),
          technicianId: selectedId === 'AUTO' ? undefined : selectedId,
          plannedDurationMinutes: 60,
        },
      },
      { toastLoadingMessage: 'Assigning job...', toastSuccessMessage: 'Job assigned — the technician has been notified' },
    );
    if (res?.success) {
      if (res.data?.queued) {
        toast.warning('No technician is available right now — the job is scheduled and waiting for auto-assignment.');
      }
      handleClose();
    }
  };

  const footer = (
    <div className="flex w-full gap-3 justify-end">
      <Button variant="outline" type="button" onClick={handleClose} disabled={isLoading}>
        Cancel
      </Button>
      <Button
        type="button"
        onClick={handleSubmit}
        disabled={!selectedId || isLoading}
        className={selectedId ? 'bg-[#1668D6] hover:bg-[#0F52AC] text-white' : 'bg-[#D0E3F9] text-white cursor-not-allowed'}
      >
        {isLoading ? 'Assigning...' : 'Assign'}
      </Button>
    </div>
  );

  return (
    <ReusableModal title="Assign this job" open={open} onOpenChange={(val) => !val && handleClose()} maxWidth="sm:max-w-[480px]" footer={footer}>
      <ReuseableForm form={form} onSubmit={handleSubmit} id="assign-job-form" className="space-y-5 -mx-5 -mt-2">
        <div className="px-5">
          <div className="font-medium text-sm" style={{ color: '#16171A' }}>{request.title}</div>
          <div className="text-sm mt-0.5" style={{ color: '#6B6D75' }}>
            {nameOf(request.customerId)} · {nameOf(request.poolId)}
          </div>
        </div>

        <div className="px-5">
          <label className="block text-xs font-medium mb-1.5" style={{ color: '#6B6D75' }}>Who should go?</label>
          <ReuseSearchInput
            placeholder="Search technicians..."
            setSearch={setSearch}
            className="w-full"
            inputClassName="h-10 py-0 text-sm bg-[#F4F4F2] border-[#E8E8E4] focus-visible:border-[#1668D6]"
          />
        </div>

        <div className="px-5">
          <button
            type="button"
            onClick={() => setSelectedId('AUTO')}
            className="w-full text-left rounded-lg px-3 py-2.5 transition-all"
            style={{
              border: `1px solid ${selectedId === 'AUTO' ? '#1668D6' : '#E8E8E4'}`,
              backgroundColor: selectedId === 'AUTO' ? '#EEF4FD' : '#FFFFFF',
            }}
          >
            <span className="text-sm font-medium" style={{ color: '#16171A' }}>Let us auto-assign</span>
            <div className="text-xs mt-0.5" style={{ color: '#9A9CA3' }}>We'll pick the best available technician</div>
          </button>
        </div>

        {isFetching ? (
          <div className="px-5 py-6 flex justify-center">
            <SpinLoader />
          </div>
        ) : (
          <>
            {suggested && (
              <div className="px-5">
                <div className="flex items-center gap-1.5 mb-2">
                  <svg width="12" height="12" viewBox="0 0 12 12" fill="none">
                    <path d="M6 1L7.5 4.5H11L8.2 6.8L9.2 10L6 7.8L2.8 10L3.8 6.8L1 4.5H4.5L6 1Z" fill="#C77A0A" />
                  </svg>
                  <span className="text-xs font-medium" style={{ color: '#C77A0A' }}>Suggested</span>
                </div>
                <TechCard tech={suggested} isSelected={selectedId === suggested.technicianId}
                  onSelect={() => setSelectedId(suggested.technicianId)} featured />
              </div>
            )}

            {others.length > 0 && (
              <div className="px-5">
                <div className="text-xs font-medium mb-2" style={{ color: '#9A9CA3' }}>Everyone else</div>
                <div className="space-y-1.5 max-h-[160px] overflow-y-auto pr-2 custom-scrollbar">
                  {others.map((tech) => (
                    <TechCard key={tech.technicianId} tech={tech}
                      isSelected={selectedId === tech.technicianId}
                      onSelect={() => { if (tech.available) setSelectedId(tech.technicianId); }}
                      featured={false} />
                  ))}
                </div>
              </div>
            )}

            {!suggested && others.length === 0 && (
              <div className="px-5 text-sm text-[#6B6D75]">No technicians found.</div>
            )}
          </>
        )}

        {warning && (
          <div className="px-5">
            <div className="flex items-start gap-2 px-3 py-2.5 rounded-lg" style={{ backgroundColor: '#FDF6EA', border: '1px solid #E8E8E4' }}>
              <svg width="14" height="14" viewBox="0 0 14 14" fill="none" className="flex-shrink-0 mt-0.5">
                <path d="M7 2V8M7 10.5V11" stroke="#C77A0A" strokeWidth="1.4" strokeLinecap="round" />
                <circle cx="7" cy="7" r="6" stroke="#C77A0A" strokeWidth="1.2" />
              </svg>
              <span className="text-xs" style={{ color: '#C77A0A' }}>{warning}</span>
            </div>
          </div>
        )}

        <div className="px-5 pb-2">
          <div className="flex items-center justify-between mb-1.5">
            <label className="block text-xs font-medium" style={{ color: '#6B6D75' }}>When?</label>
            {day === 'Custom' && (
              <span className="text-xs font-medium text-[#1668D6]">
                {format(selectedDate, 'MMM d, yyyy')}
              </span>
            )}
          </div>
          <div className="flex gap-2 items-center">
            {(['Today', 'Tomorrow'] as const).map((d) => (
              <button
                key={d}
                type="button"
                onClick={() => {
                  const newD = new Date();
                  if (d === 'Tomorrow') newD.setDate(newD.getDate() + 1);
                  setValue('selectedDate', newD);
                }}
                className="flex-1 text-sm font-medium rounded-lg cursor-pointer transition-colors"
                style={{
                  height: 40,
                  border: `1px solid ${day === d ? '#1668D6' : '#E8E8E4'}`,
                  backgroundColor: day === d ? '#EEF4FD' : '#FFFFFF',
                  color: day === d ? '#1668D6' : '#3A3B40',
                }}
              >
                {d}
              </button>
            ))}

            <FormDatePicker
              control={control}
              name="selectedDate"
              showText={false}
              triggerClassName={cn(
                'h-10 px-2.5 rounded-lg border-[#E8E8E4] bg-white text-sm shadow-none hover:bg-gray-50 cursor-pointer',
                day === 'Custom' ? 'border-[#1668D6] bg-[#EEF4FD] text-[#1668D6]' : 'text-[#3A3B40]',
              )}
            />

            <div className="flex-1">
              <FormTimePicker
                control={control}
                name="selectedTimeDate"
                formatString="HH:mm"
                timeFormat="24-hour"
                triggerClassName="w-full h-10 rounded-lg border-[#E8E8E4] bg-white text-sm text-[#3A3B40] font-normal justify-between px-3 hover:bg-gray-50 shadow-none cursor-pointer"
              />
            </div>
          </div>
        </div>
      </ReuseableForm>
    </ReusableModal>
  );
}

function TechCard({ tech, isSelected, onSelect, featured }: {
  tech: ITechnicianSuggestion; isSelected: boolean; onSelect: () => void; featured: boolean
}) {
  const disabled = !tech.available;

  return (
    <button onClick={onSelect} disabled={disabled} type="button"
      className="w-full text-left rounded-lg px-3 py-2.5 transition-all"
      style={{
        border: `1px solid ${isSelected ? '#1668D6' : featured ? '#D6D6D0' : '#E8E8E4'}`,
        backgroundColor: isSelected ? '#EEF4FD' : featured ? '#FBFBFA' : '#FFFFFF',
        opacity: disabled ? 0.5 : 1,
        cursor: disabled ? 'not-allowed' : 'pointer',
      }}>
      <div className="flex items-center gap-2.5">
        <div className="rounded-full flex items-center justify-center text-xs font-semibold flex-shrink-0"
          style={{ width: 30, height: 30, backgroundColor: '#EEF4FD', color: '#1668D6' }}>
          {tech.name.split(' ').map((n) => n[0]).join('').slice(0, 2)}
        </div>
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2">
            <span className="text-sm font-medium" style={{ color: '#16171A' }}>{tech.name}{tech.kind === 'INSTALLER' ? ' (Installer)' : ''}</span>
            {disabled && <span className="text-xs px-1.5 py-0.5 rounded" style={{ backgroundColor: '#FDF6EA', color: '#C77A0A' }}>Not available</span>}
            {!disabled && tech.outsideShift && <span className="text-xs px-1.5 py-0.5 rounded" style={{ backgroundColor: '#FDF6EA', color: '#C77A0A' }}>Off shift</span>}
          </div>
          {featured && !disabled ? (
            <div className="text-xs mt-0.5" style={{ color: '#6B6D75' }}>
              Closest{tech.distanceKm != null ? ` — ${tech.distanceKm} km away` : ''} · Has room today ({tech.load.assigned} of {tech.load.capacity})
            </div>
          ) : (
            <div className="text-xs mt-0.5" style={{ color: '#9A9CA3' }}>
              {tech.area || '—'} · {tech.load.assigned} of {tech.load.capacity}
            </div>
          )}
        </div>
        {isSelected && (
          <div className="flex-shrink-0 rounded-full flex items-center justify-center" style={{ width: 18, height: 18, backgroundColor: '#1668D6' }}>
            <svg width="10" height="10" viewBox="0 0 10 10" fill="none">
              <path d="M2 5L4.5 7.5L8.5 3" stroke="white" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </div>
        )}
      </div>
    </button>
  );
}

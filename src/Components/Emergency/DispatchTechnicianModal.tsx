import { useEffect, useMemo, useRef, useState } from 'react';
import { useForm } from 'react-hook-form';
import ReusableModal from '@/Components/ui/CustomUi/ReuseableModal';
import { FormDatePicker, FormTimePicker, ReuseableForm } from '@/Components/ui/CustomUi/ReuseForm/Form';
import { cn } from '@/lib/utils';
import ReuseSearchInput from '@/Components/ui/CustomUi/ReuseForm/ReuseSearchInput';
import SpinLoader from '@/Components/ui/CustomUi/SpinLoader';
import { Button } from '@/Components/ui/button';
import { IIncident, ITechnicianSuggestion } from '@/types';
import { useGetTechnicianSuggestionsQuery } from '@/redux/features/visits/visitsApi';
import { useDispatchIncidentMutation } from '@/redux/features/emergency/emergencyApi';
import tryCatchWrapper from '@/utils/tryCatchWrapper';

const idOf = (v: { _id: string } | string | null | undefined) => (v && typeof v === 'object' ? v._id : v || '');

function techWarning(tech: ITechnicianSuggestion): string | null {
  if (!tech.available) return tech.reason;
  if (tech.outsideShift) return `${tech.name.split(' ')[0]} is off shift at this time. Call before you send this job.`;
  if (!tech.load.hasRoom) return `${tech.name.split(' ')[0]} is already at daily capacity.`;
  if (tech.distanceKm != null && tech.distanceKm >= 20) return `${tech.name.split(' ')[0]} is ${tech.distanceKm} km away from this job.`;
  return null;
}

interface Props {
  open: boolean;
  onClose: () => void;
  incident: IIncident;
}

export default function DispatchTechnicianModal({ open, onClose, incident }: Props) {
  const poolId = idOf(incident.poolId);
  const [search, setSearch] = useState('');
  const [selectedId, setSelectedId] = useState<string | null>(null);

  // "As soon as possible" lets the backend book now + 5 min; "Pick a time" sends scheduledAt.
  // Emergencies may go to someone who is off shift (`emergency: true`); leave and overlapping jobs still block.
  const [when, setWhen] = useState<'NOW' | 'LATER'>('NOW');
  const form = useForm<{ selectedDate: Date; selectedTimeDate: Date }>({
    defaultValues: {
      selectedDate: (() => {
        const d = new Date();
        d.setDate(d.getDate() + 1);
        return d;
      })(),
      selectedTimeDate: (() => {
        const d = new Date();
        d.setHours(9, 0, 0, 0);
        return d;
      })(),
    },
  });
  const selectedDate = form.watch('selectedDate');
  const selectedTimeDate = form.watch('selectedTimeDate');
  // Clicking the already selected day in the calendar clears the value while the field still shows the
  // old date: put the last valid value back so what is shown is what gets sent.
  const lastValid = useRef({ date: selectedDate, time: selectedTimeDate });
  useEffect(() => {
    if (selectedDate && !Number.isNaN(new Date(selectedDate).getTime())) lastValid.current.date = selectedDate;
    else form.setValue('selectedDate', lastValid.current.date);
  }, [selectedDate, form]);
  useEffect(() => {
    if (selectedTimeDate && !Number.isNaN(new Date(selectedTimeDate).getTime())) lastValid.current.time = selectedTimeDate;
    else form.setValue('selectedTimeDate', lastValid.current.time);
  }, [selectedTimeDate, form]);
  // The pickers can hand back an empty or invalid value (e.g. clicking the selected day again clears it).
  const laterAt = useMemo(() => {
    if (!selectedDate || !selectedTimeDate) return null;
    const d = new Date(selectedDate);
    const t = new Date(selectedTimeDate);
    if (Number.isNaN(d.getTime()) || Number.isNaN(t.getTime())) return null;
    d.setHours(t.getHours(), t.getMinutes(), 0, 0);
    return d.toISOString();
  }, [selectedDate, selectedTimeDate]);

  // One fixed "now" per time the modal opens. A fresh `new Date()` on every render changed the query
  // argument each time, so RTK Query refetched in a loop and `isFetching` never turned false (endless spinner).
  const nowAt = useMemo(() => new Date().toISOString(), [open]);
  const scheduledAt = when === 'NOW' ? nowAt : laterAt;
  const { data, isFetching } = useGetTechnicianSuggestionsQuery(
    { poolId, scheduledAt: scheduledAt ?? '', durationMinutes: 60, emergency: true },
    { skip: !open || !poolId || !scheduledAt },
  );
  const [dispatchIncident, { isLoading }] = useDispatchIncidentMutation();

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
    setWhen('NOW');
    onClose();
  };

  const handleSubmit = async () => {
    if (!selectedId || !scheduledAt) return;
    const res = await tryCatchWrapper(
      dispatchIncident,
      {
        params: { id: incident._id },
        body: when === 'LATER' && laterAt ? { technicianId: selectedId, scheduledAt: laterAt } : { technicianId: selectedId },
      },
      { toastLoadingMessage: 'Dispatching technician...', toastSuccessMessage: 'Technician dispatched — they have been notified' },
    );
    if (res?.success) handleClose();
  };

  const footer = (
    <div className="flex w-full gap-3 justify-end">
      <Button variant="outline" type="button" onClick={handleClose} disabled={isLoading}>Cancel</Button>
      <Button
        type="button"
        onClick={handleSubmit}
        disabled={!selectedId || !scheduledAt || isLoading}
        className={selectedId && scheduledAt ? 'bg-[#1668D6] text-white hover:bg-blue-700 shadow-none' : 'bg-[#DBEAFF] text-[#1668D6] hover:bg-[#DBEAFF] shadow-none opacity-50'}
      >
        {isLoading ? 'Dispatching...' : 'Dispatch'}
      </Button>
    </div>
  );

  return (
    <ReusableModal open={open} onOpenChange={(v) => !v && handleClose()} title="Send technician" maxWidth="sm:max-w-[550px]" footer={footer}>
      <div className="mb-5">
        <p className="font-medium text-[#16171A]">{incident.title || incident.description}</p>
        <p className="text-sm text-[#6B6D75]">{incident.poolId && typeof incident.poolId === 'object' ? incident.poolId.name : incident.poolId}</p>
      </div>

      <ReuseableForm form={form} onSubmit={() => undefined} className="space-y-2 mb-5">
        <label className="text-sm text-[#6B6D75]">When?</label>
        <div className="flex gap-2">
          {([
            ['NOW', 'As soon as possible'],
            ['LATER', 'Pick a time'],
          ] as const).map(([key, label]) => (
            <button
              key={key}
              type="button"
              onClick={() => {
                setWhen(key);
                setSelectedId(null);
              }}
              className={cn(
                'flex-1 h-10 text-sm font-medium rounded-lg border cursor-pointer transition-colors',
                when === key ? 'border-[#1668D6] bg-[#EEF4FD] text-[#1668D6]' : 'border-[#E8E8E4] bg-white text-[#3A3B40]',
              )}
            >
              {label}
            </button>
          ))}
        </div>
        {when === 'LATER' && (
          <div className="flex gap-2 items-center">
            <FormDatePicker
              control={form.control}
              name="selectedDate"
              triggerClassName="h-10 px-3 rounded-lg border-[#E8E8E4] bg-white text-sm text-[#3A3B40] shadow-none hover:bg-gray-50 cursor-pointer"
            />
            <div className="flex-1">
              <FormTimePicker
                control={form.control}
                name="selectedTimeDate"
                formatString="HH:mm"
                timeFormat="24-hour"
                triggerClassName="w-full h-10 rounded-lg border-[#E8E8E4] bg-white text-sm text-[#3A3B40] font-normal justify-between px-3 hover:bg-gray-50 shadow-none cursor-pointer"
              />
            </div>
          </div>
        )}
        {when === 'LATER' && !laterAt && <p className="text-xs text-[#D6493C]">Pick a date and a time.</p>}
      </ReuseableForm>

      <div className="space-y-2 mb-4">
        <label className="text-sm text-[#6B6D75]">Who should go?</label>
        <ReuseSearchInput
          placeholder="Search technicians..."
          setSearch={setSearch}
          className="w-full"
          inputClassName="w-full px-4 py-2 text-sm border border-[#E8E8E4] rounded-lg bg-[#F9F9F8]"
        />
      </div>

      {isFetching ? (
        <div className="py-6 flex justify-center"><SpinLoader /></div>
      ) : (
        <div className="space-y-4">
          {suggested && (
            <div>
              <div className="flex items-center gap-2 mb-2">
                <span className="text-amber-500 text-xs">★</span>
                <span className="text-xs font-medium text-[#C77A0A]">Suggested</span>
              </div>
              <TechRow tech={suggested} isSelected={selectedId === suggested.technicianId} onSelect={() => setSelectedId(suggested.technicianId)} />
            </div>
          )}

          {others.length > 0 && (
            <div>
              <div className="text-xs font-medium text-[#6B6D75] mb-2">Everyone else</div>
              <div className="space-y-2 max-h-[220px] overflow-y-auto pr-1">
                {others.map((tech) => (
                  <TechRow key={tech.technicianId} tech={tech} isSelected={selectedId === tech.technicianId} onSelect={() => tech.available && setSelectedId(tech.technicianId)} />
                ))}
              </div>
            </div>
          )}

          {!suggested && others.length === 0 && (
            <div className="text-sm text-[#6B6D75]">No technicians found.</div>
          )}
        </div>
      )}

      {warning && (
        <div className="flex items-start gap-2 px-3 py-2.5 rounded-lg mt-4" style={{ backgroundColor: '#FDF6EA', border: '1px solid #E8E8E4' }}>
          <span className="text-xs" style={{ color: '#C77A0A' }}>{warning}</span>
        </div>
      )}
    </ReusableModal>
  );
}

function TechRow({ tech, isSelected, onSelect }: { tech: ITechnicianSuggestion; isSelected: boolean; onSelect: () => void }) {
  const disabled = !tech.available;
  const initials = tech.name.split(' ').map((n) => n[0]).join('').slice(0, 2);

  return (
    <div
      onClick={() => !disabled && onSelect()}
      className={`border rounded-lg p-3 flex items-center justify-between transition-colors ${disabled
        ? 'border-[#E8E8E4] opacity-70 bg-gray-50'
        : isSelected
          ? 'border-[#1668D6] bg-[#F3F8FF] cursor-pointer'
          : 'border-[#E8E8E4] hover:bg-gray-50 cursor-pointer'
        }`}
    >
      <div className="flex items-center gap-3">
        <div className="w-10 h-10 rounded-full bg-white border border-[#E8E8E4] flex items-center justify-center text-sm font-medium text-[#1668D6] shrink-0">{initials}</div>
        <div>
          <div className="flex items-center gap-2">
            <span className="text-sm font-medium text-[#16171A]">{tech.name}{tech.kind === 'INSTALLER' ? ' (Installer)' : ''}</span>
            {disabled && <span className="text-[10px] font-medium text-amber-600 bg-amber-50 px-2 py-0.5 rounded">Not available</span>}
            {!disabled && tech.outsideShift && <span className="text-[10px] font-medium text-amber-600 bg-amber-50 px-2 py-0.5 rounded">Off shift</span>}
          </div>
          <div className="text-xs text-[#6B6D75]">
            {tech.area || '—'} · {tech.load.assigned} of {tech.load.capacity}
            {tech.distanceKm != null ? ` · ${tech.distanceKm} km away` : ''}
          </div>
        </div>
      </div>
      {isSelected && (
        <div className="w-5 h-5 rounded-full bg-[#1668D6] flex items-center justify-center text-white shrink-0">
          <svg width="10" height="10" viewBox="0 0 10 10" fill="none"><path d="M2 5L4.5 7.5L8.5 3" stroke="white" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" /></svg>
        </div>
      )}
    </div>
  );
}

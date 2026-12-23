import { useState } from 'react';
import ReusableModal from '@/Components/ui/CustomUi/ReuseableModal';
import ReuseSearchInput from '@/Components/ui/CustomUi/ReuseForm/ReuseSearchInput';
import SpinLoader from '@/Components/ui/CustomUi/SpinLoader';
import { Button } from '@/Components/ui/button';
import { IVisit, ITechnicianSuggestion } from '@/types';
import { nameOf } from './visitHelpers';
import { useGetTechnicianSuggestionsQuery, useAssignVisitMutation } from '@/redux/features/visits/visitsApi';
import tryCatchWrapper from '@/utils/tryCatchWrapper';

interface Props {
  visit: IVisit;
  open: boolean;
  onClose: () => void;
}

function initials(name: string) {
  return name.split(' ').map((n) => n[0]).join('').slice(0, 2);
}

function techWarning(tech: ITechnicianSuggestion): string | null {
  if (!tech.available) return tech.reason;
  if (!tech.load.hasRoom) return `${tech.name.split(' ')[0]} is already at daily capacity.`;
  if (tech.distanceKm != null && tech.distanceKm >= 20) return `${tech.name.split(' ')[0]} is ${tech.distanceKm} km away from this job.`;
  return null;
}

export default function AssignJobModal({ visit, open, onClose }: Props) {
  const [search, setSearch] = useState('');
  const [selectedId, setSelectedId] = useState<string | null>(null);

  const { data, isFetching } = useGetTechnicianSuggestionsQuery({ visitId: visit._id }, { skip: !open });
  const [assignVisit, { isLoading }] = useAssignVisitMutation();

  const all = data?.data ?? [];
  const filtered = all.filter(
    (t) => t.name.toLowerCase().includes(search.toLowerCase()) || (t.area || '').toLowerCase().includes(search.toLowerCase())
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
      assignVisit,
      { params: { id: visit._id }, body: { technicianId: selectedId } },
      { toastLoadingMessage: 'Assigning job...', toastSuccessMessage: 'Job assigned — the technician has been notified' }
    );
    if (res?.success) handleClose();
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
    <ReusableModal title={visit.technicianId ? 'Reassign this job' : 'Assign this job'} open={open} onOpenChange={(v) => !v && handleClose()} maxWidth="sm:max-w-[480px]" footer={footer}>
      <div className="space-y-5 -mx-5 -mt-2">
        <div className="px-5">
          <div className="font-medium text-sm" style={{ color: '#16171A' }}>{visit.title || visit.category || visit.type}</div>
          <div className="text-sm mt-0.5" style={{ color: '#6B6D75' }}>
            {nameOf(visit.customerId)} · {nameOf(visit.poolId)}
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
                <TechCard tech={suggested} isSelected={selectedId === suggested.technicianId} onSelect={() => setSelectedId(suggested.technicianId)} featured />
              </div>
            )}

            {others.length > 0 && (
              <div className="px-5">
                <div className="text-xs font-medium mb-2" style={{ color: '#9A9CA3' }}>Everyone else</div>
                <div className="space-y-1.5 max-h-[220px] overflow-y-auto pr-2 custom-scrollbar">
                  {others.map((tech) => (
                    <TechCard
                      key={tech.technicianId}
                      tech={tech}
                      isSelected={selectedId === tech.technicianId}
                      onSelect={() => setSelectedId(tech.technicianId)}
                      featured={false}
                    />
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
      </div>
    </ReusableModal>
  );
}

function TechCard({ tech, isSelected, onSelect, featured }: { tech: ITechnicianSuggestion; isSelected: boolean; onSelect: () => void; featured: boolean }) {
  const disabled = !tech.available;

  return (
    <button
      onClick={onSelect}
      disabled={disabled}
      className="w-full text-left rounded-lg px-3 py-2.5 transition-all"
      style={{
        border: `1px solid ${isSelected ? '#1668D6' : featured ? '#D6D6D0' : '#E8E8E4'}`,
        backgroundColor: isSelected ? '#EEF4FD' : featured ? '#FBFBFA' : '#FFFFFF',
        opacity: disabled ? 0.5 : 1,
        cursor: disabled ? 'not-allowed' : 'pointer',
      }}
    >
      <div className="flex items-center gap-2.5">
        <div className="rounded-full flex items-center justify-center text-xs font-semibold flex-shrink-0" style={{ width: 30, height: 30, backgroundColor: '#EEF4FD', color: '#1668D6' }}>
          {initials(tech.name)}
        </div>
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2">
            <span className="text-sm font-medium" style={{ color: '#16171A' }}>{tech.name}{tech.kind === 'INSTALLER' ? ' (Installer)' : ''}</span>
            {disabled && (
              <span className="text-xs px-1.5 py-0.5 rounded" style={{ backgroundColor: '#FDF6EA', color: '#C77A0A' }}>
                Not available
              </span>
            )}
          </div>
          {featured && !disabled ? (
            <div className="text-xs mt-0.5" style={{ color: '#6B6D75' }}>
              Closest{tech.distanceKm != null ? ` — ${tech.distanceKm} km away` : ''} · Has room today ({tech.load.assigned} of {tech.load.capacity})
            </div>
          ) : (
            <div className="text-xs mt-0.5" style={{ color: '#9A9CA3' }}>
              {tech.area || '—'} · {tech.load.assigned} of {tech.load.capacity}
              {tech.distanceKm != null ? ` · ${tech.distanceKm} km` : ''}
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

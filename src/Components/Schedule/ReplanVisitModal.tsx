import { useEffect, useMemo, useState } from 'react';
import ReusableModal from '@/Components/ui/CustomUi/ReuseableModal';
import SpinLoader from '@/Components/ui/CustomUi/SpinLoader';
import { Button } from '@/Components/ui/button';
import { cn } from '@/lib/utils';
import tryCatchWrapper from '@/utils/tryCatchWrapper';
import { useGetTechnicianSuggestionsQuery, useReplanVisitMutation } from '@/redux/features/visits/visitsApi';
import type { IVisit, TReplanReasonCode } from '@/types';
import { nameOf } from './visitHelpers';

export const REPLAN_REASONS: { code: TReplanReasonCode; label: string }[] = [
  { code: 'TECHNICIAN_SICK', label: 'Technician is ill' },
  { code: 'TECHNICIAN_HOLIDAY', label: 'Technician is on holiday' },
  { code: 'TECHNICIAN_UNAVAILABLE', label: 'Technician is not available' },
  { code: 'WEATHER', label: 'Weather' },
  { code: 'NO_ACCESS', label: 'No access to the pool' },
  { code: 'OTHER', label: 'Other reason' },
];
const TECHNICIAN_REASONS: TReplanReasonCode[] = ['TECHNICIAN_SICK', 'TECHNICIAN_HOLIDAY', 'TECHNICIAN_UNAVAILABLE'];
const AUTO = 'AUTO';

const pad = (n: number) => String(n).padStart(2, '0');
const localDate = (d: Date) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
const localTime = (d: Date) => `${pad(d.getHours())}:${pad(d.getMinutes())}`;
const idOf = (ref: IVisit['technicianId'] | IVisit['poolId']) => (ref && typeof ref === 'object' ? ref._id : ref) || '';

/**
 * "Could not go ahead" (client document, 22 December 2026): record why the visit cannot happen as
 * planned and give it to another technician and/or another time. Without a technician, a technician
 * reason sends it back to automatic assignment (never to the same technician).
 */
export default function ReplanVisitModal({ visit, onClose }: { visit: IVisit; onClose: () => void }) {
  const planned = new Date(visit.scheduledAt);
  const [reasonCode, setReasonCode] = useState<TReplanReasonCode>('TECHNICIAN_SICK');
  const [reason, setReason] = useState('');
  const [day, setDay] = useState(localDate(planned));
  const [time, setTime] = useState(localTime(planned));
  const currentTech = idOf(visit.technicianId);
  const [techId, setTechId] = useState<string>(AUTO);
  const when = useMemo(() => new Date(`${day}T${time}`), [day, time]);
  const validWhen = !Number.isNaN(when.getTime());
  const { data, isFetching, isError: suggestionsFailed } = useGetTechnicianSuggestionsQuery(
    { poolId: idOf(visit.poolId), scheduledAt: validWhen ? when.toISOString() : visit.scheduledAt, durationMinutes: visit.plannedDurationMinutes },
    { skip: !validWhen }
  );
  const techReason = TECHNICIAN_REASONS.includes(reasonCode);
  const technicians = (data?.data ?? []).filter((t) => !(techReason && t.technicianId === currentTech));
  const [replan, { isLoading }] = useReplanVisitMutation();
  const timeChanged = validWhen && when.getTime() !== planned.getTime();
  const needsText = reasonCode === 'OTHER' && !reason.trim();
  // The technician's day is full at the new time: the office may still save (backend VISIT_CONFLICT).
  const [conflict, setConflict] = useState<string | null>(null);
  useEffect(() => setConflict(null), [day, time, techId, reasonCode]);

  const handleSave = async (force = false) => {
    const body = {
      reasonCode,
      ...(force ? { force: true } : {}),
      ...(reason.trim() ? { reason: reason.trim() } : {}),
      ...(techId !== AUTO && techId !== currentTech ? { technicianId: techId } : {}),
      ...(timeChanged ? { scheduledAt: when.toISOString() } : {}),
    };
    const res = await tryCatchWrapper(
      replan,
      { params: { id: visit._id }, body },
      { toastLoadingMessage: 'Saving...', toastSuccessMessage: 'Visit moved' }
    );
    if (res?.success) onClose();
    else if (res && 'code' in res && res.code === 'VISIT_CONFLICT') setConflict(res.message);
  };

  const autoHint = techReason
    ? 'The system picks another technician (never the same one).'
    : currentTech
      ? `Keep ${nameOf(visit.technicianId)}.`
      : 'The system picks a technician.';

  return (
    <ReusableModal
      open
      onOpenChange={(o) => !o && onClose()}
      title="Could not go ahead"
      description={`${nameOf(visit.customerId)} · ${nameOf(visit.poolId)} · ${planned.toLocaleDateString()} ${localTime(planned)}`}
      maxWidth="sm:max-w-[560px]"
      footer={
        <>
          <Button variant="outline" onClick={onClose} disabled={isLoading}>
            Cancel
          </Button>
          {conflict ? (
            <Button onClick={() => handleSave(true)} disabled={isLoading}>
              Save anyway
            </Button>
          ) : (
            <Button onClick={() => handleSave()} disabled={isLoading || needsText || !validWhen}>
              Save and move the visit
            </Button>
          )}
        </>
      }
    >
      <div className="flex flex-col gap-5">
        {conflict && (
          <div className="rounded-lg border border-[#F2D3A0] bg-[#FFF8EC] px-3 py-2 text-sm text-[#8A5A00]">
            {conflict.replace(/\. Send force=true to save anyway\.?$/, '')}. You can still save.
          </div>
        )}
        <label className="flex flex-col gap-1.5">
          <span className="text-xs font-medium text-[#6B6D75]">Why can it not go ahead?</span>
          <select
            value={reasonCode}
            onChange={(e) => setReasonCode(e.target.value as TReplanReasonCode)}
            className="h-10 rounded-lg border border-[#E8E8E4] bg-white px-3 text-sm"
          >
            {REPLAN_REASONS.map((r) => (
              <option key={r.code} value={r.code}>
                {r.label}
              </option>
            ))}
          </select>
          <textarea
            value={reason}
            onChange={(e) => setReason(e.target.value)}
            rows={2}
            maxLength={1000}
            placeholder={reasonCode === 'OTHER' ? 'Write the reason' : 'Details (optional)'}
            className="rounded-lg border border-[#E8E8E4] bg-white px-3 py-2 text-sm resize-y"
          />
        </label>

        <div className="grid grid-cols-2 gap-3">
          <label className="flex flex-col gap-1.5">
            <span className="text-xs font-medium text-[#6B6D75]">Day</span>
            <input type="date" value={day} onChange={(e) => setDay(e.target.value)} className="h-10 rounded-lg border border-[#E8E8E4] bg-white px-3 text-sm" />
          </label>
          <label className="flex flex-col gap-1.5">
            <span className="text-xs font-medium text-[#6B6D75]">Time</span>
            <input type="time" value={time} onChange={(e) => setTime(e.target.value)} className="h-10 rounded-lg border border-[#E8E8E4] bg-white px-3 text-sm" />
          </label>
        </div>

        <div className="flex flex-col gap-1.5">
          <span className="text-xs font-medium text-[#6B6D75]">Who goes instead?</span>
          <div className="flex flex-col rounded-lg border border-[#E8E8E4] divide-y divide-[#F0F0EE] max-h-64 overflow-y-auto">
            <button
              type="button"
              onClick={() => setTechId(AUTO)}
              className={cn('text-left px-3 py-2.5 cursor-pointer', techId === AUTO ? 'bg-[#EEF4FD]' : 'hover:bg-[#FAFAF9]')}
            >
              <div className={cn('text-sm font-medium', techId === AUTO ? 'text-[#1668D6]' : 'text-[#16171A]')}>Let the system choose</div>
              <div className="text-xs text-[#6B6D75]">{autoHint}</div>
            </button>
            {isFetching ? (
              <div className="py-6 flex justify-center">
                <SpinLoader />
              </div>
            ) : suggestionsFailed ? (
              <div className="px-3 py-4 text-sm text-[#D6493C]">Could not load the technicians. Let the system choose, or try again.</div>
            ) : (
              technicians.map((t) => (
                <button
                  key={t.technicianId}
                  type="button"
                  onClick={() => setTechId(t.technicianId)}
                  className={cn('text-left px-3 py-2.5 cursor-pointer', techId === t.technicianId ? 'bg-[#EEF4FD]' : 'hover:bg-[#FAFAF9]')}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className={cn('text-sm font-medium', techId === t.technicianId ? 'text-[#1668D6]' : 'text-[#16171A]')}>
                      {t.name}
                      {t.kind === 'INSTALLER' ? ' (Installer)' : ''}
                      {t.technicianId === currentTech ? ' (now)' : ''}
                    </span>
                    <span className={cn('text-xs', t.available && t.load.hasRoom ? 'text-[#0F9F6E]' : 'text-[#C77A0A]')}>
                      {t.available ? (t.load.hasRoom ? 'Free' : 'Day is full') : t.reason || 'Not available'}
                    </span>
                  </div>
                  <div className="text-xs text-[#6B6D75]">
                    {t.load.assigned}/{t.load.capacity} visits that day
                    {t.distanceKm != null ? ` · ${t.distanceKm} km` : ''}
                    {t.area ? ` · ${t.area}` : ''}
                  </div>
                </button>
              ))
            )}
          </div>
        </div>
      </div>
    </ReusableModal>
  );
}

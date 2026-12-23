import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { IServiceRequestDetail } from '@/types';
import { resolveImageUrl } from '@/helpers/config/envConfig';
import { formatDateTime } from '@/utils/dateFormet';
import CancelAssignmentModal from './CancelAssignmentModal';
import CancelRequestModal from './CancelRequestModal';
import AddChargeModal from '@/Components/PendingCharges/AddChargeModal';
import { CHARGE_KIND_LABEL } from '@/Components/PendingCharges/ReviewPendingChargeModal';
import { useGetPendingChargesQuery } from '@/redux/features/pendingCharges/pendingChargesApi';

interface RequestDetailProps {
  request: IServiceRequestDetail;
  onBack: () => void;
  onAssign?: (request: IServiceRequestDetail) => void;
  onReassign?: (request: IServiceRequestDetail) => void;
}

const nameOf = (v: { name: string } | string | null | undefined) => (v && typeof v === 'object' ? v.name : v || '—');

function getInitials(name: string): string {
  if (!name) return '';
  return name.split(' ').map((n) => n[0]).join('').slice(0, 2).toUpperCase();
}

export default function RequestDetail({ request, onBack, onAssign, onReassign }: RequestDetailProps) {
  const navigate = useNavigate();
  const [cancelAssignmentOpen, setCancelAssignmentOpen] = useState(false);
  const [cancelRequestOpen, setCancelRequestOpen] = useState(false);
  const [charging, setCharging] = useState(false);
  // Billing for this request (client, 23 Dec 2026): what has been charged so far, and "Charge for this".
  const { data: chargesData, isError: chargesFailed } = useGetPendingChargesQuery({ requestId: request._id });
  const charges = chargesData?.data ?? [];
  const idOf = (v: unknown) => (v && typeof v === 'object' ? (v as { _id: string })._id : (v as string | undefined)) || '';
  const customerRef = request.customerId && typeof request.customerId === 'object' ? request.customerId : null;

  const techName = nameOf(request.technicianId);
  const techAvatar = getInitials(techName);
  const photos = request.attachments || [];
  const visitSummary = request.visitSummary;

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-2 text-sm">
        <button onClick={onBack} className="font-medium text-[#1668D6] hover:underline cursor-pointer flex items-center gap-1 transition-colors">
          ← Requests
        </button>
        <span className="text-[#D6D6D0]">/</span>
        <span className="text-[#9A9CA3]">{nameOf(request.customerId)}</span>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-[1fr_310px] gap-6 items-start">
        <div className="bg-white rounded-xl border border-[#E8E8E4] overflow-hidden shadow-xs">
          <div className="px-6 py-5 border-b border-[#E8E8E4]">
            <h2 className="text-xl font-semibold text-[#16171A]">{request.title}</h2>
            <div className="text-sm text-[#9A9CA3] mt-1">
              {nameOf(request.customerId)} · {nameOf(request.poolId)} · {formatDateTime(request.createdAt)}
            </div>
          </div>

          <div className="p-6 space-y-5">
            <div className="p-4 rounded-xl bg-[#F4F4F2] text-[#3A3B40] text-sm leading-relaxed font-normal">
              "{request.description}"
            </div>

            {photos.length > 0 && (
              <div className="flex items-center gap-3 pt-1 flex-wrap">
                {photos.map((photo, i) => (
                  <a
                    key={i}
                    href={resolveImageUrl(photo)}
                    target="_blank"
                    rel="noreferrer"
                    className="w-[84px] h-[64px] rounded-lg bg-[#F4F4F2] border border-[#E8E8E4] overflow-hidden hover:opacity-80 transition-opacity"
                  >
                    <img src={resolveImageUrl(photo)} alt={`Attachment ${i + 1}`} className="w-full h-full object-cover" />
                  </a>
                ))}
              </div>
            )}

            {request.cancelReason && request.status === 'CANCELLED' && (
              <div className="text-xs text-[#9A9CA3]">Cancelled: {request.cancelReason}</div>
            )}
          </div>
        </div>

        <div className="bg-white rounded-xl border border-[#E8E8E4] p-6 space-y-5 shadow-xs">
          <div>
            <span className="text-xs uppercase font-medium tracking-wider text-[#9A9CA3] mb-2 block">STATUS</span>
            {request.status === 'ASSIGNED' && (
              <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-[#FEF6E7] text-[#C77A0A]">Assigned</span>
            )}
            {request.status === 'IN_PROGRESS' && (
              <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-[#EEF4FD] text-[#1668D6]">In progress</span>
            )}
            {request.status === 'DONE' && (
              <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-[#E8F8F0] text-[#0F9F6E]">Done</span>
            )}
            {request.status === 'NEW' && (
              <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-[#F4F4F2] text-[#6B6D75]">New</span>
            )}
            {request.status === 'CANCELLED' && (
              <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-[#FDEDED] text-[#D6493C]">Cancelled</span>
            )}
          </div>

          <div className="border-t border-[#E8E8E4]" />

          {request.status === 'ASSIGNED' && (
            <div className="space-y-4">
              <div>
                <span className="text-xs uppercase font-medium tracking-wider text-[#9A9CA3] mb-2 block">ASSIGNED TO</span>
                <div className="flex items-center gap-2.5">
                  <div className="w-7 h-7 rounded-full bg-[#EEF4FD] text-[#1668D6] font-semibold text-xs flex items-center justify-center flex-shrink-0">
                    {techAvatar}
                  </div>
                  <span className="text-sm font-medium text-[#16171A]">{techName}</span>
                </div>
              </div>

              <div>
                <span className="text-xs uppercase font-medium tracking-wider text-[#9A9CA3] mb-1 block">SCHEDULED FOR</span>
                <div className="text-sm text-[#16171A]">
                  {typeof request.visitId === 'object' && request.visitId?.scheduledAt ? formatDateTime(request.visitId.scheduledAt) : '—'}
                </div>
                <div className="text-xs text-[#9A9CA3] mt-1.5">
                  {request.assignedBy ? `Assigned by ${nameOf(request.assignedBy)}${request.assignedAt ? `, ${formatDateTime(request.assignedAt)}` : ''}` : '—'}
                </div>
              </div>

              <div className="flex items-center gap-2.5 pt-2">
                <button
                  onClick={() => onReassign?.(request)}
                  className="flex-1 py-2 px-3 rounded-lg text-sm font-medium text-[#16171A] bg-[#F4F4F2] hover:bg-[#EAEAE8] transition-colors cursor-pointer text-center"
                >
                  Reassign
                </button>
                <button
                  onClick={() => setCancelAssignmentOpen(true)}
                  className="flex-1 py-2 px-3 rounded-lg text-sm font-medium text-[#D6493C] bg-[#FDEDED] hover:bg-[#FCD8D8] transition-colors cursor-pointer text-center"
                >
                  Cancel assignment
                </button>
              </div>
            </div>
          )}

          {request.status === 'IN_PROGRESS' && (
            <div className="space-y-4">
              <div>
                <span className="text-xs uppercase font-medium tracking-wider text-[#9A9CA3] mb-2 block">TECHNICIAN ON SITE</span>
                <div className="flex items-center gap-2.5">
                  <div className="w-7 h-7 rounded-full bg-[#EEF4FD] text-[#1668D6] font-semibold text-xs flex items-center justify-center flex-shrink-0">
                    {techAvatar}
                  </div>
                  <span className="text-sm font-medium text-[#16171A]">{techName}</span>
                </div>
              </div>

              <div>
                <span className="text-xs uppercase font-medium tracking-wider text-[#9A9CA3] mb-1 block">STARTED</span>
                <div className="text-sm text-[#16171A]">
                  {visitSummary?.arrivedAt ? formatDateTime(visitSummary.arrivedAt) : '—'}
                </div>
              </div>

              <div className="pt-2">
                <div className="w-full py-2.5 px-3 rounded-lg text-xs font-medium text-[#1668D6] bg-[#EEF4FD] border border-[#D0E3F9] text-center select-none">
                  Visit in progress — no actions available
                </div>
              </div>
            </div>
          )}

          {request.status === 'DONE' && (
            <div className="space-y-4">
              <div>
                <span className="text-xs uppercase font-medium tracking-wider text-[#9A9CA3] mb-2 block">COMPLETED BY</span>
                <div className="flex items-center gap-2.5">
                  <div className="w-7 h-7 rounded-full bg-[#EEF4FD] text-[#1668D6] font-semibold text-xs flex items-center justify-center flex-shrink-0">
                    {techAvatar}
                  </div>
                  <span className="text-sm font-medium text-[#16171A]">{techName}</span>
                </div>
              </div>

              <div>
                <span className="text-xs uppercase font-medium tracking-wider text-[#9A9CA3] mb-1 block">VISIT SUMMARY</span>
                <div className="text-sm text-[#16171A]">
                  {visitSummary?.arrivedAt && visitSummary?.leftAt
                    ? `Arrived ${formatDateTime(visitSummary.arrivedAt)} · Left ${formatDateTime(visitSummary.leftAt)}${visitSummary.durationMinutes ? ` · ${visitSummary.durationMinutes} min` : ''}`
                    : '—'}
                </div>
              </div>

              <div>
                <span className="text-xs uppercase font-medium tracking-wider text-[#9A9CA3] mb-1 block">WHAT WAS DONE</span>
                <div className="text-sm text-[#16171A]">{visitSummary?.whatWasDone || '—'}</div>
              </div>

              <div className="pt-2">
                <button
                  onClick={() => visitSummary?.reportId && navigate(`/admin/visit-reports/${visitSummary.reportId}`)}
                  disabled={!visitSummary?.reportId}
                  className="w-full py-2.5 px-3 rounded-lg text-sm font-medium text-[#1668D6] bg-[#EEF4FD] hover:bg-[#E0EEFD] border border-[#D0E3F9] transition-colors flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  See full visit report →
                </button>
              </div>
            </div>
          )}

          {request.status === 'NEW' && (
            <div className="space-y-4">
              <p className="text-xs text-[#6B6D75]">
                This request has not been scheduled or assigned to a technician yet.
              </p>
              <button
                onClick={() => onAssign?.(request)}
                className="w-full py-2.5 px-3 rounded-lg text-sm font-medium text-white bg-[#1668D6] hover:bg-[#0F52AC] transition-colors cursor-pointer text-center"
              >
                Assign this job
              </button>
              <button
                onClick={() => setCancelRequestOpen(true)}
                className="w-full py-2 px-3 rounded-lg text-sm font-medium text-[#D6493C] bg-[#FDEDED] hover:bg-[#FCD8D8] transition-colors cursor-pointer text-center"
              >
                Cancel this request
              </button>
            </div>
          )}

          {request.status === 'CANCELLED' && (
            <p className="text-xs text-[#6B6D75]">This request was cancelled and needs no further action.</p>
          )}

          {request.status !== 'CANCELLED' && (
            <div className="mt-5 pt-4 border-t border-[#F0F0EE] space-y-2.5">
              <span className="text-xs uppercase font-medium tracking-wider text-[#9A9CA3] block">BILLING</span>
              {chargesFailed ? (
                <p className="text-xs text-[#D6493C]">Could not load the charges of this request.</p>
              ) : charges.length === 0 ? (
                <p className="text-xs text-[#6B6D75]">Nothing charged for this request yet.</p>
              ) : (
                charges.map((c) => (
                  <div key={c._id} className="flex items-center justify-between gap-2 text-xs">
                    <span className="text-[#16171A] line-clamp-1">{c.description || CHARGE_KIND_LABEL[c.kind] || c.kind}</span>
                    <span className="shrink-0 text-[#6B6D75] tabular-nums">
                      €{(c.amount ?? 0).toFixed(2)} · {c.status === 'PENDING_REVIEW' ? 'to review' : c.status === 'INVOICED' ? 'invoiced' : c.status === 'WAIVED' ? 'waived' : 'approved'}
                    </span>
                  </div>
                ))
              )}
              {customerRef && (
                <button
                  onClick={() => setCharging(true)}
                  className="w-full py-2 px-3 rounded-lg text-sm font-medium text-[#1668D6] bg-[#EEF4FD] hover:bg-[#E0EEFD] border border-[#D0E3F9] transition-colors cursor-pointer text-center"
                >
                  Charge for this
                </button>
              )}
            </div>
          )}
        </div>
      </div>

      {cancelAssignmentOpen && (
        <CancelAssignmentModal
          open={cancelAssignmentOpen}
          onClose={() => setCancelAssignmentOpen(false)}
          request={request}
        />
      )}

      {charging && customerRef && (
        <AddChargeModal
          preset={{
            customer: { _id: customerRef._id, name: customerRef.name },
            poolId: idOf(request.poolId),
            requestId: request._id,
            visitId: idOf(request.visitId) || undefined,
            description: request.title,
          }}
          onClose={() => setCharging(false)}
        />
      )}

      {cancelRequestOpen && (
        <CancelRequestModal
          open={cancelRequestOpen}
          onClose={() => setCancelRequestOpen(false)}
          request={request}
        />
      )}
    </div>
  );
}

import { useState } from 'react';
import { IRequestData } from '@/types/requests.type';
import ReassignModal from './ReassignModal';
import CancelAssignmentModal from './CancelAssignmentModal';
import { useNavigate } from 'react-router-dom';

interface RequestDetailProps {
  request: IRequestData;
  onBack: () => void;
  onAssign?: (request: IRequestData) => void;
  onReassign?: (requestId: number | string, newTech: string) => void;
  onCancelAssignment?: (requestId: number | string) => void;
}

function getInitials(name: string): string {
  if (!name) return '';
  return name
    .split(' ')
    .map((n) => n[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();
}

export default function RequestDetail({
  request,
  onBack,
  onAssign,
  onReassign,
  onCancelAssignment,
}: RequestDetailProps) {
  const navigate = useNavigate();
  const [reassignOpen, setReassignOpen] = useState(false);
  const [cancelOpen, setCancelOpen] = useState(false);

  const techName = request.technician || 'Carlos Martínez';
  const techAvatar = request.technicianAvatar || getInitials(techName);

  const photos = request.photos && request.photos.length > 0 ? request.photos : ['Photo 1', 'Photo 2', 'Photo 3'];

  return (
    <div className="space-y-6">
      {/* Breadcrumbs navigation */}
      <div className="flex items-center gap-2 text-sm">
        <button
          onClick={onBack}
          className="font-medium text-[#1668D6] hover:underline cursor-pointer flex items-center gap-1 transition-colors"
        >
          ← Requests
        </button>
        <span className="text-[#D6D6D0]">/</span>
        <span className="text-[#9A9CA3]">{request.customer}</span>
      </div>

      {/* Main Grid: Content Card + Sidebar Card */}
      <div className="grid grid-cols-1 lg:grid-cols-[1fr_310px] gap-6 items-start">
        {/* Left: Request Main Content */}
        <div className="bg-white rounded-xl border border-[#E8E8E4] overflow-hidden shadow-xs">
          {/* Header */}
          <div className="px-6 py-5 border-b border-[#E8E8E4]">
            <h2 className="text-xl font-semibold text-[#16171A]">{request.type}</h2>
            <div className="text-sm text-[#9A9CA3] mt-1">
              {request.customer} · {request.pool} · {request.age} ago
            </div>
          </div>

          {/* Body */}
          <div className="p-6 space-y-5">
            {/* Customer Quote Box */}
            <div className="p-4 rounded-xl bg-[#F4F4F2] text-[#3A3B40] text-sm leading-relaxed font-normal">
              "{request.customerNote || "The pump is making a grinding noise and isn't pulling water. Could someone come look at it?"}"
            </div>

            {/* Photos */}
            <div className="flex items-center gap-3 pt-1">
              {photos.map((photo, i) => (
                <div
                  key={i}
                  className="w-[84px] h-[64px] rounded-lg bg-[#F4F4F2] border border-[#E8E8E4] flex items-center justify-center text-xs text-[#9A9CA3] font-medium hover:bg-[#EAEAE8] transition-colors cursor-pointer select-none"
                >
                  {photo}
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Right: Sidebar Panel */}
        <div className="bg-white rounded-xl border border-[#E8E8E4] p-6 space-y-5 shadow-xs">
          {/* Status Section */}
          <div>
            <span className="text-xs uppercase font-medium tracking-wider text-[#9A9CA3] mb-2 block">
              STATUS
            </span>
            {request.status === 'Assigned' && (
              <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-[#FEF6E7] text-[#C77A0A]">
                Assigned
              </span>
            )}
            {request.status === 'In progress' && (
              <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-[#EEF4FD] text-[#1668D6]">
                In progress
              </span>
            )}
            {request.status === 'Done' && (
              <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-[#E8F8F0] text-[#0F9F6E]">
                Done
              </span>
            )}
            {request.status === 'New' && (
              <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-[#F4F4F2] text-[#6B6D75]">
                New
              </span>
            )}
          </div>

          <div className="border-t border-[#E8E8E4]" />

          {/* Assigned state */}
          {request.status === 'Assigned' && (
            <div className="space-y-4">
              <div>
                <span className="text-xs uppercase font-medium tracking-wider text-[#9A9CA3] mb-2 block">
                  ASSIGNED TO
                </span>
                <div className="flex items-center gap-2.5">
                  <div className="w-7 h-7 rounded-full bg-[#EEF4FD] text-[#1668D6] font-semibold text-xs flex items-center justify-center flex-shrink-0">
                    {techAvatar}
                  </div>
                  <span className="text-sm font-medium text-[#16171A]">{techName}</span>
                </div>
              </div>

              <div>
                <span className="text-xs uppercase font-medium tracking-wider text-[#9A9CA3] mb-1 block">
                  SCHEDULED FOR
                </span>
                <div className="text-sm text-[#16171A]">
                  {request.scheduledFor || 'Tomorrow, 26 August · 09:00'}
                </div>
                <div className="text-xs text-[#9A9CA3] mt-1.5">
                  {request.assignedBy
                    ? `Assigned by ${request.assignedBy}, ${request.assignedTimeAgo || '5 hours ago'}`
                    : 'Assigned by Laura García, 5 hours ago'}
                </div>
              </div>

              <div className="flex items-center gap-2.5 pt-2">
                <button
                  onClick={() => setReassignOpen(true)}
                  className="flex-1 py-2 px-3 rounded-lg text-sm font-medium text-[#16171A] bg-[#F4F4F2] hover:bg-[#EAEAE8] transition-colors cursor-pointer text-center"
                >
                  Reassign
                </button>
                <button
                  onClick={() => setCancelOpen(true)}
                  className="flex-1 py-2 px-3 rounded-lg text-sm font-medium text-[#D6493C] bg-[#FDEDED] hover:bg-[#FCD8D8] transition-colors cursor-pointer text-center"
                >
                  Cancel assignment
                </button>
              </div>
            </div>
          )}

          {/* In progress state */}
          {request.status === 'In progress' && (
            <div className="space-y-4">
              <div>
                <span className="text-xs uppercase font-medium tracking-wider text-[#9A9CA3] mb-2 block">
                  TECHNICIAN ON SITE
                </span>
                <div className="flex items-center gap-2.5">
                  <div className="w-7 h-7 rounded-full bg-[#EEF4FD] text-[#1668D6] font-semibold text-xs flex items-center justify-center flex-shrink-0">
                    {techAvatar}
                  </div>
                  <span className="text-sm font-medium text-[#16171A]">{techName}</span>
                </div>
              </div>

              <div>
                <span className="text-xs uppercase font-medium tracking-wider text-[#9A9CA3] mb-1 block">
                  STARTED
                </span>
                <div className="text-sm text-[#16171A]">
                  {request.startedAt || 'Today, 10:15 · 45 minutes ago'}
                </div>
              </div>

              <div className="pt-2">
                <div className="w-full py-2.5 px-3 rounded-lg text-xs font-medium text-[#1668D6] bg-[#EEF4FD] border border-[#D0E3F9] text-center select-none">
                  Visit in progress — no actions available
                </div>
              </div>
            </div>
          )}

          {/* Done state */}
          {request.status === 'Done' && (
            <div className="space-y-4">
              <div>
                <span className="text-xs uppercase font-medium tracking-wider text-[#9A9CA3] mb-2 block">
                  COMPLETED BY
                </span>
                <div className="flex items-center gap-2.5">
                  <div className="w-7 h-7 rounded-full bg-[#EEF4FD] text-[#1668D6] font-semibold text-xs flex items-center justify-center flex-shrink-0">
                    {techAvatar}
                  </div>
                  <span className="text-sm font-medium text-[#16171A]">
                    {request.completedBy || techName}
                  </span>
                </div>
              </div>

              <div>
                <span className="text-xs uppercase font-medium tracking-wider text-[#9A9CA3] mb-1 block">
                  VISIT SUMMARY
                </span>
                <div className="text-sm text-[#16171A]">
                  {request.visitSummary || 'Arrived 09:30 · Left 10:15 · 45 minutes'}
                </div>
              </div>

              <div>
                <span className="text-xs uppercase font-medium tracking-wider text-[#9A9CA3] mb-1 block">
                  WHAT WAS DONE
                </span>
                <div className="text-sm text-[#16171A]">
                  {request.whatWasDone || 'Pump bearing replaced. Tested and running quietly.'}
                </div>
              </div>

              <div className="pt-2">
                <button
                  onClick={() => navigate('/admin/visit-reports')}
                  className="w-full py-2.5 px-3 rounded-lg text-sm font-medium text-[#1668D6] bg-[#EEF4FD] hover:bg-[#E0EEFD] border border-[#D0E3F9] transition-colors flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  See full visit report →
                </button>
              </div>
            </div>
          )}

          {/* New state */}
          {request.status === 'New' && (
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
            </div>
          )}
        </div>
      </div>

      {/* Modals */}
      {reassignOpen && (
        <ReassignModal
          open={reassignOpen}
          onClose={() => setReassignOpen(false)}
          requestTitle={request.type}
          customerName={request.customer}
          poolName={request.pool}
          onConfirmReassign={(newTech) => {
            onReassign?.(request.id, newTech);
          }}
        />
      )}

      {cancelOpen && (
        <CancelAssignmentModal
          open={cancelOpen}
          onClose={() => setCancelOpen(false)}
          customerName={request.customer}
          poolName={request.pool}
          technicianName={techName}
          onConfirmCancel={() => {
            onCancelAssignment?.(request.id);
          }}
        />
      )}
    </div>
  );
}

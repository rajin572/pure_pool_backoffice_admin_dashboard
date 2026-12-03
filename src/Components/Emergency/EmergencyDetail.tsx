import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Tag from '@/Components/ui/CustomUi/ReuseTag';
import { IIncident } from '@/types';
import ConfirmModal from '@/Components/ui/CustomUi/Modal/ConfirmModal';
import DispatchTechnicianModal from './DispatchTechnicianModal';
import { resolveImageUrl } from '@/helpers/config/envConfig';
import { formatDateTime } from '@/utils/dateFormet';
import { useUpdateIncidentMutation } from '@/redux/features/emergency/emergencyApi';
import tryCatchWrapper from '@/utils/tryCatchWrapper';

const nameOf = (v: { name: string } | string | null | undefined) => (v && typeof v === 'object' ? v.name : v || '—');

export default function EmergencyDetail({ incident, onBack }: { incident: IIncident; onBack: () => void }) {
  const [dispatchOpen, setDispatchOpen] = useState(false);
  const [sortedModalOpen, setSortedModalOpen] = useState(false);
  const navigate = useNavigate();
  const [updateIncident, { isLoading }] = useUpdateIncidentMutation();

  const canDispatch = incident.status === 'OPEN' || incident.status === 'ACKNOWLEDGED';
  const canMarkSorted = incident.status !== 'RESOLVED';

  const handleMarkSorted = async (_record: IIncident, note?: string) => {
    const res = await tryCatchWrapper(
      updateIncident,
      { params: { id: incident._id }, body: { status: 'RESOLVED', note } },
      { toastLoadingMessage: 'Marking as sorted...', toastSuccessMessage: 'Marked as sorted' },
    );
    if (res?.success) setSortedModalOpen(false);
  };

  return (
    <>
      <div>
        <div className="flex items-center gap-3 mb-6">
          <button onClick={onBack} className="text-sm font-medium cursor-pointer hover:underline" style={{ color: '#1668D6' }}>← Emergency</button>
          <span style={{ color: '#D6D6D0' }}>/</span>
          <span className="text-sm" style={{ color: '#9A9CA3' }}>{nameOf(incident.customerId)}</span>
        </div>
        <div className="grid gap-6 md:grid-cols-[1fr_280px] items-start">
          <div className="rounded-xl overflow-hidden bg-white border border-[#E8E8E4]">
            <div className="px-6 py-5 border-b border-[#E8E8E4]">
              <div className="flex items-center gap-3 mb-3">
                {incident.severity === 'CRITICAL' && <Tag theme="error">Critical</Tag>}
                {/* Q-31: the backend stores the technician's "Caution" as HIGH; keep HIGH in the data, show "Caution" here. */}
                {incident.severity === 'HIGH' && <Tag theme="warning">Caution</Tag>}
                {incident.severity === 'MEDIUM' && <Tag theme="blue">Medium</Tag>}
                {incident.severity === 'LOW' && <Tag theme="blue">Low</Tag>}
              </div>
              <h2 className="font-semibold text-2xl text-[#16171A] mb-1">{incident.title || incident.description}</h2>
              <div className="text-sm text-[#9A9CA3]">
                {nameOf(incident.customerId)} · {nameOf(incident.poolId)} · reported by {nameOf(incident.reportedBy)}, {formatDateTime(incident.createdAt)}
              </div>
            </div>
            <div className="px-6 py-5">
              <div className="text-sm p-4 rounded-lg bg-[#F4F4F2] text-[#3A3B40]">
                "{incident.description}"
              </div>
              {incident.attachments.length > 0 && (
                <div className="flex items-center gap-2 mt-4 flex-wrap">
                  {incident.attachments.map((photo, i) => (
                    <a key={i} href={resolveImageUrl(photo)} target="_blank" rel="noreferrer" className="rounded-lg overflow-hidden bg-[#F4F4F2] border border-[#E8E8E4]" style={{ width: 80, height: 60 }}>
                      <img src={resolveImageUrl(photo)} alt={`Photo ${i + 1}`} className="w-full h-full object-cover" />
                    </a>
                  ))}
                </div>
              )}
              {incident.resolutionNote && (
                <div className="text-xs text-[#9A9CA3] mt-4">Resolution note: {incident.resolutionNote}</div>
              )}
            </div>
          </div>
          <div className="space-y-3">
            {canDispatch && (
              <button onClick={() => setDispatchOpen(true)} className="w-full text-sm font-medium rounded-lg h-10 bg-[#1668D6] text-white cursor-pointer hover:bg-blue-700 transition-colors">
                Send technician
              </button>
            )}
            {!canDispatch && incident.status !== 'RESOLVED' && (
              <div className="w-full text-xs font-medium rounded-lg py-2.5 px-3 bg-[#EEF4FD] text-[#1668D6] border border-[#D0E3F9] text-center">
                Assigned to {nameOf(incident.assigneeId)}
              </div>
            )}
            {canMarkSorted && (
              <button onClick={() => setSortedModalOpen(true)} className="w-full text-sm font-medium rounded-lg h-10 bg-[#ECFAF4] text-[#0F9F6E] border border-[#B6EDD8] cursor-pointer hover:bg-green-100 transition-colors">
                Mark as sorted
              </button>
            )}
            {typeof incident.visitId === 'object' && incident.visitId && (
              <button onClick={() => navigate('/admin/schedule')} className="w-full text-sm font-medium rounded-lg h-10 bg-[#F4F4F2] text-[#3A3B40] cursor-pointer hover:bg-[#EAEAE8] transition-colors">
                View on schedule
              </button>
            )}
          </div>
        </div>
      </div>

      {dispatchOpen && (
        <DispatchTechnicianModal open={dispatchOpen} onClose={() => setDispatchOpen(false)} incident={incident} />
      )}

      <ConfirmModal<IIncident>
        open={sortedModalOpen}
        onCancel={() => setSortedModalOpen(false)}
        currentRecord={incident}
        onConfirm={handleMarkSorted}
        title="Mark as sorted?"
        description={
          <div className="text-sm text-[#6B6D75] mt-2">
            <p className="mb-1">You're about to mark this incident as sorted:</p>
            <p className="font-medium text-[#16171A] mb-4">"{incident.title || incident.description}"</p>
            <p>This will move it to the Sorted tab. Make sure the issue is genuinely resolved before confirming.</p>
          </div>
        }
        confirmText="Yes, mark as sorted"
        cancelText="Cancel"
        variant="success"
        iconPreset="accept"
        withReason
        reasonLabel="Resolution note (optional)"
        reasonRequired={false}
        loading={isLoading}
      />
    </>
  );
}

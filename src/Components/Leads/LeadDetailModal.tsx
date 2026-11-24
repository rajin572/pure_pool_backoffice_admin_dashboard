import { useState } from 'react';
import { Link } from 'react-router-dom';
import ReusableModal from '@/Components/ui/CustomUi/ReuseableModal';
import { Button } from '@/Components/ui/button';
import { cn } from '@/lib/utils';
import tryCatchWrapper from '@/utils/tryCatchWrapper';
import { formetDateAndTime } from '@/utils/dateFormet';
import { useUpdateLeadMutation } from '@/redux/features/leads/leadsApi';
import { useGetStaffListQuery } from '@/redux/features/staff/staffApi';
import type { ILead, IUpdateLeadBody, TLeadStatus } from '@/types';

export const LEAD_STATUS_LABELS: Record<TLeadStatus, string> = {
  NEW: 'New',
  CONTACTED: 'Contacted',
  CONVERTED: 'Converted',
  CLOSED: 'Closed',
};
export const LEAD_STATUSES = Object.keys(LEAD_STATUS_LABELS) as TLeadStatus[];

function Row({ label, value }: { label: string; value?: string }) {
  return (
    <div className="flex flex-col gap-0.5">
      <span className="text-xs font-medium text-[#6B6D75]">{label}</span>
      <span className="text-sm text-[#1A1A1E] break-words whitespace-pre-wrap">{value || '—'}</span>
    </div>
  );
}

interface Props {
  lead: ILead;
  onClose: () => void;
}

/** Mount with `key={lead._id}` so the form starts from the row that was opened. */
export default function LeadDetailModal({ lead, onClose }: Props) {
  const [status, setStatus] = useState<TLeadStatus>(lead.status);
  const [notes, setNotes] = useState(lead.notes ?? '');
  const [assignedTo, setAssignedTo] = useState(lead.assignedTo ?? '');
  const [updateLead, { isLoading }] = useUpdateLeadMutation();
  // The staff list is ADMIN/MANAGER only; if it fails the assignee is simply not editable here.
  const { data: staffData, isError: staffError } = useGetStaffListQuery();
  const staff = (staffData?.data ?? []).filter((s) => s.accountStatus === 'APPROVED');

  const dirty =
    status !== lead.status || notes !== (lead.notes ?? '') || assignedTo !== (lead.assignedTo ?? '');

  const handleSave = async () => {
    const body: IUpdateLeadBody = {};
    if (status !== lead.status) body.status = status;
    if (notes !== (lead.notes ?? '')) body.notes = notes;
    if (assignedTo && assignedTo !== (lead.assignedTo ?? '')) body.assignedTo = assignedTo;
    const res = await tryCatchWrapper(
      updateLead,
      { params: { id: lead._id }, body },
      { toastLoadingMessage: 'Saving lead...', toastSuccessMessage: 'Lead updated' }
    );
    if (res?.success) onClose();
  };

  return (
    <ReusableModal
      open
      onOpenChange={(o) => !o && onClose()}
      title={lead.name}
      description={lead.kind === 'CONTACT' ? 'Contact message' : 'Quote request'}
      maxWidth="sm:max-w-[640px]"
      footer={
        <>
          <Button variant="outline" onClick={onClose} disabled={isLoading}>
            Cancel
          </Button>
          <Button onClick={handleSave} disabled={!dirty || isLoading}>
            Save
          </Button>
        </>
      }
    >
      <div className="flex flex-col gap-5">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <Row label="Email" value={lead.email} />
          <Row label="Phone" value={lead.phone} />
          <Row label="Plan chosen" value={lead.selectedPlanCode} />
          <Row label="Pool size" value={lead.poolSize} />
          <Row label="Pool location" value={lead.poolLocation} />
          <Row label="Received" value={formetDateAndTime(lead.createdAt)} />
        </div>
        <Row label="Message" value={lead.message} />

        {lead.customerId && (
          <Link
            to={`/admin/customers/${lead.customerId}`}
            className="text-sm font-medium text-[#1668D6] hover:underline"
          >
            Open the linked customer
          </Link>
        )}

        <div className="flex flex-col gap-2">
          <span className="text-xs font-medium text-[#6B6D75]">Status</span>
          <div className="flex flex-wrap gap-2">
            {LEAD_STATUSES.map((s) => (
              <button
                key={s}
                type="button"
                onClick={() => setStatus(s)}
                className={cn(
                  'px-3 py-1.5 rounded-lg text-sm border transition-colors cursor-pointer',
                  status === s
                    ? 'bg-[#EEF4FD] border-[#1668D6] text-[#1668D6] font-medium'
                    : 'bg-white border-[#E8E8E4] text-[#6B6D75] hover:text-[#16171A]'
                )}
              >
                {LEAD_STATUS_LABELS[s]}
              </button>
            ))}
          </div>
        </div>

        {!staffError && (
          <label className="flex flex-col gap-2">
            <span className="text-xs font-medium text-[#6B6D75]">Assigned to</span>
            <select
              value={assignedTo}
              onChange={(e) => setAssignedTo(e.target.value)}
              className="h-10 rounded-lg border border-[#E8E8E4] bg-white px-3 text-sm text-[#1A1A1E]"
            >
              {/* The API cannot clear an assignee, so "Nobody" is only the starting state. */}
              {!lead.assignedTo && <option value="">Nobody yet</option>}
              {staff.map((s) => (
                <option key={s._id} value={s._id}>
                  {s.name}
                </option>
              ))}
            </select>
          </label>
        )}

        <label className="flex flex-col gap-2">
          <span className="text-xs font-medium text-[#6B6D75]">Internal notes</span>
          <textarea
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            maxLength={8000}
            rows={4}
            placeholder="What was said, what to do next…"
            className="rounded-lg border border-[#E8E8E4] bg-white px-3 py-2 text-sm text-[#1A1A1E] resize-y"
          />
        </label>
      </div>
    </ReusableModal>
  );
}

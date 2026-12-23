import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import ReusableModal from '@/Components/ui/CustomUi/ReuseableModal';
import { Button } from '@/Components/ui/button';
import { cn } from '@/lib/utils';
import tryCatchWrapper from '@/utils/tryCatchWrapper';
import { formetDateAndTime } from '@/utils/dateFormet';
import { useUpdateLeadMutation } from '@/redux/features/leads/leadsApi';
import { useGetStaffListQuery } from '@/redux/features/staff/staffApi';
import { useGlobalSearchQuery } from '@/redux/features/customers/customersApi';
import type { ILead, IUpdateLeadBody, TLeadStatus } from '@/types';

export const LEAD_STATUS_LABELS: Record<TLeadStatus, string> = {
  NEW: 'New',
  CONTACTED: 'Contacted',
  CONVERTED: 'Converted',
  // Stored as CLOSED; the client calls it "Rejected" (22 December 2026).
  CLOSED: 'Rejected',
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
  const [customerId, setCustomerId] = useState(lead.customerId ?? '');
  const [customerLabel, setCustomerLabel] = useState('');
  const [customerSearch, setCustomerSearch] = useState('');
  const [customerQuery, setCustomerQuery] = useState('');
  useEffect(() => {
    const t = setTimeout(() => setCustomerQuery(customerSearch.trim()), 350);
    return () => clearTimeout(t);
  }, [customerSearch]);
  // Same search the header box uses (`GET /search`); only the customers part is shown here.
  const { data: searchData, isFetching: isSearching } = useGlobalSearchQuery(customerQuery, {
    skip: customerQuery.length < 2,
  });
  const customerResults = searchData?.data?.customers ?? [];
  const [updateLead, { isLoading }] = useUpdateLeadMutation();
  // The staff list is ADMIN/MANAGER only; if it fails the assignee is simply not editable here.
  const { data: staffData, isError: staffError } = useGetStaffListQuery();
  const staff = (staffData?.data ?? []).filter((s) => s.accountStatus === 'APPROVED');

  const dirty =
    status !== lead.status ||
    notes !== (lead.notes ?? '') ||
    assignedTo !== (lead.assignedTo ?? '') ||
    customerId !== (lead.customerId ?? '');

  const handleSave = async () => {
    const body: IUpdateLeadBody = {};
    if (status !== lead.status) body.status = status;
    if (notes !== (lead.notes ?? '')) body.notes = notes;
    if (assignedTo && assignedTo !== (lead.assignedTo ?? '')) body.assignedTo = assignedTo;
    if (customerId && customerId !== (lead.customerId ?? '')) body.customerId = customerId;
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
      description={
        lead.source === 'MANUAL'
          ? 'Added by the office'
          : lead.source === 'IMPORT'
            ? 'Imported'
            : lead.kind === 'CONTACT'
              ? 'Contact message'
              : 'Quote request'
      }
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

        <div className="flex flex-col gap-2">
          <span className="text-xs font-medium text-[#6B6D75]">Linked customer</span>
          {customerId ? (
            <div className="flex items-center justify-between gap-3 rounded-lg border border-[#E8E8E4] px-3 py-2">
              <Link
                to={`/admin/customers/${customerId}`}
                className="text-sm font-medium text-[#1668D6] hover:underline truncate"
              >
                {customerLabel || 'Open the linked customer'}
              </Link>
              {/* The API cannot unlink a customer, so Undo only exists for a choice made in this window. */}
              {customerId !== (lead.customerId ?? '') && (
                <button
                  type="button"
                  onClick={() => {
                    setCustomerId(lead.customerId ?? '');
                    setCustomerLabel('');
                  }}
                  className="text-xs font-medium text-[#6B6D75] hover:text-[#16171A] cursor-pointer shrink-0"
                >
                  Undo
                </button>
              )}
            </div>
          ) : (
            <>
              <input
                value={customerSearch}
                onChange={(e) => setCustomerSearch(e.target.value)}
                placeholder="Search a customer by name or email"
                className="h-10 rounded-lg border border-[#E8E8E4] bg-white px-3 text-sm text-[#1A1A1E]"
              />
              {isSearching && <span className="text-xs text-[#6B6D75]">Searching…</span>}
              {!isSearching && customerQuery.length >= 2 && customerResults.length === 0 && (
                <span className="text-xs text-[#6B6D75]">No customers found.</span>
              )}
              {customerResults.length > 0 && (
                <div className="flex flex-col rounded-lg border border-[#E8E8E4] divide-y divide-[#F0F0EE] overflow-hidden">
                  {customerResults.map((c) => (
                    <button
                      key={c._id}
                      type="button"
                      onClick={() => {
                        setCustomerId(c._id);
                        setCustomerLabel(`${c.name} · ${c.email}`);
                        setCustomerSearch('');
                      }}
                      className="text-left px-3 py-2 text-sm hover:bg-[#FAFAF9] cursor-pointer"
                    >
                      <span className="font-medium text-[#16171A]">{c.name}</span>
                      <span className="text-[#6B6D75]"> · {c.email}</span>
                    </button>
                  ))}
                </div>
              )}
            </>
          )}
        </div>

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

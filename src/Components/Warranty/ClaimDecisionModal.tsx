import { useState } from 'react';
import ReusableModal from '@/Components/ui/CustomUi/ReuseableModal';
import { Button } from '@/Components/ui/button';
import tryCatchWrapper from '@/utils/tryCatchWrapper';
import { useUpdateWarrantyClaimMutation } from '@/redux/features/warranty/warrantyApi';

export type TClaimDecision = 'APPROVED' | 'REJECTED' | 'RESOLVED';

const COPY: Record<TClaimDecision, { title: string; description: string; button: string; done: string }> = {
  APPROVED: {
    title: 'Approve claim',
    description: 'The machine is covered by the warranty. The customer is told.',
    button: 'Approve',
    done: 'Claim approved',
  },
  REJECTED: {
    title: 'Not covered',
    description: 'The warranty does not cover this. The customer sees your reason.',
    button: 'Mark as not covered',
    done: 'Claim marked as not covered',
  },
  RESOLVED: {
    title: 'Mark as resolved',
    description: 'Say how the problem was solved. The claim is closed.',
    button: 'Mark resolved',
    done: 'Claim resolved',
  },
};

const field = 'rounded-lg border border-[#E8E8E4] bg-white px-3 py-2 text-sm outline-none focus:border-[#1668D6] resize-y';
const label = 'text-xs font-medium text-[#6B6D75]';

/** Approve / Not covered (needs a reason) / Resolved (needs how it was solved): `PATCH /warranty-claims/:id`. */
export default function ClaimDecisionModal({
  claimId,
  decision,
  currentResolution,
  onClose,
}: {
  claimId: string;
  decision: TClaimDecision;
  currentResolution?: string;
  onClose: () => void;
}) {
  const [note, setNote] = useState('');
  const [resolution, setResolution] = useState(currentResolution ?? '');
  const [update, { isLoading }] = useUpdateWarrantyClaimMutation();
  const copy = COPY[decision];

  const problem =
    decision === 'REJECTED' && !note.trim()
      ? 'Say why the claim is not covered.'
      : decision === 'RESOLVED' && !resolution.trim()
        ? 'Say how the claim was resolved.'
        : null;

  const save = async () => {
    if (problem) return;
    const res = await tryCatchWrapper(
      update,
      {
        params: { id: claimId },
        body: {
          status: decision,
          ...(note.trim() ? { note: note.trim() } : {}),
          ...(decision === 'RESOLVED' ? { resolution: resolution.trim() } : {}),
        },
      },
      { toastLoadingMessage: 'Saving...', toastSuccessMessage: copy.done },
    );
    if (res?.success) onClose();
  };

  return (
    <ReusableModal
      open
      onOpenChange={(o) => !o && !isLoading && onClose()}
      title={copy.title}
      description={copy.description}
      maxWidth="sm:max-w-[500px]"
      footer={
        <>
          <Button variant="outline" onClick={onClose} disabled={isLoading}>
            Cancel
          </Button>
          <Button onClick={save} disabled={!!problem || isLoading}>
            {isLoading ? 'Saving...' : copy.button}
          </Button>
        </>
      }
    >
      <div className="flex flex-col gap-4">
        {decision === 'RESOLVED' && (
          <label className="flex flex-col gap-1.5">
            <span className={label}>How was it resolved?</span>
            <textarea value={resolution} onChange={(e) => setResolution(e.target.value)} rows={3} maxLength={2000} className={field} autoFocus />
          </label>
        )}
        <label className="flex flex-col gap-1.5">
          <span className={label}>{decision === 'REJECTED' ? 'Why is it not covered?' : 'Note (optional)'}</span>
          <textarea value={note} onChange={(e) => setNote(e.target.value)} rows={3} maxLength={2000} className={field} autoFocus={decision !== 'RESOLVED'} />
        </label>
        {problem && <div className="text-xs text-[#B54708] bg-[#FFF4E5] rounded-lg px-3 py-2">{problem}</div>}
      </div>
    </ReusableModal>
  );
}

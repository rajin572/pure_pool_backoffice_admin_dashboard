import { useState } from 'react';
import ReusableModal from '@/Components/ui/CustomUi/ReuseableModal';
import { IServiceRequest } from '@/types';
import { useUpdateRequestStatusMutation } from '@/redux/features/requests/requestsApi';
import tryCatchWrapper from '@/utils/tryCatchWrapper';

const nameOf = (v: { name: string } | string | null | undefined) => (v && typeof v === 'object' ? v.name : v || '—');

interface Props {
  open: boolean;
  onClose: () => void;
  request: IServiceRequest;
}

export default function CancelRequestModal({ open, onClose, request }: Props) {
  const [reason, setReason] = useState('');
  const [updateRequestStatus, { isLoading }] = useUpdateRequestStatusMutation();

  const handleConfirm = async () => {
    const res = await tryCatchWrapper(
      updateRequestStatus,
      { params: { id: request._id }, body: { status: 'CANCELLED', reason: reason || undefined } },
      { toastLoadingMessage: 'Cancelling request...', toastSuccessMessage: 'Request cancelled' },
    );
    if (res?.success) onClose();
  };

  const footer = (
    <div className="flex w-full gap-3 justify-end pt-2">
      <button
        onClick={onClose}
        disabled={isLoading}
        className="text-sm font-medium px-4 rounded-lg cursor-pointer transition-colors"
        style={{ height: 40, backgroundColor: '#FFFFFF', border: '1px solid #E8E8E4', color: '#3A3B40' }}
      >
        Keep request
      </button>
      <button
        onClick={handleConfirm}
        disabled={isLoading}
        className="text-sm font-medium px-4 rounded-lg cursor-pointer transition-colors bg-[#D6493C] hover:bg-[#C23C30] text-white disabled:opacity-60"
        style={{ height: 40 }}
      >
        {isLoading ? 'Cancelling...' : 'Cancel request'}
      </button>
    </div>
  );

  return (
    <ReusableModal
      title="Cancel this request?"
      description={`${nameOf(request.customerId)} · ${nameOf(request.poolId)}`}
      open={open}
      onOpenChange={(val) => !val && onClose()}
      maxWidth="sm:max-w-[440px]"
      footer={footer}
    >
      <div className="pt-1 pb-3 space-y-3 text-sm">
        <p className="text-[#6B6D75]">
          The customer will be notified this request was cancelled.
        </p>
        <div>
          <label className="block text-xs font-medium mb-1.5 text-[#6B6D75]">Reason (optional)</label>
          <textarea
            value={reason}
            onChange={(e) => setReason(e.target.value)}
            rows={3}
            placeholder="e.g. Duplicate of another request"
            className="w-full rounded-lg border border-[#E8E8E4] px-3 py-2 text-sm text-[#16171A] outline-none focus:border-[#1668D6]"
          />
        </div>
      </div>
    </ReusableModal>
  );
}

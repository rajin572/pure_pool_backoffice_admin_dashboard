import ReusableModal from '@/Components/ui/CustomUi/ReuseableModal';
import { IServiceRequest } from '@/types';
import { useUnassignRequestMutation } from '@/redux/features/requests/requestsApi';
import tryCatchWrapper from '@/utils/tryCatchWrapper';

const nameOf = (v: { name: string } | string | null | undefined) => (v && typeof v === 'object' ? v.name : v || '—');

interface Props {
  open: boolean;
  onClose: () => void;
  request: IServiceRequest;
}

export default function CancelAssignmentModal({ open, onClose, request }: Props) {
  const [unassignRequest, { isLoading }] = useUnassignRequestMutation();

  const handleConfirm = async () => {
    const res = await tryCatchWrapper(
      unassignRequest,
      { params: { id: request._id }, body: {} },
      { toastLoadingMessage: 'Cancelling assignment...', toastSuccessMessage: 'Assignment cancelled' },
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
        Keep assignment
      </button>
      <button
        onClick={handleConfirm}
        disabled={isLoading}
        className="text-sm font-medium px-4 rounded-lg cursor-pointer transition-colors bg-[#D6493C] hover:bg-[#C23C30] text-white disabled:opacity-60"
        style={{ height: 40 }}
      >
        {isLoading ? 'Cancelling...' : 'Cancel assignment'}
      </button>
    </div>
  );

  return (
    <ReusableModal
      title="Cancel this assignment?"
      description={`${nameOf(request.customerId)} · ${nameOf(request.poolId)}`}
      open={open}
      onOpenChange={(val) => !val && onClose()}
      maxWidth="sm:max-w-[440px]"
      footer={footer}
    >
      <div className="pt-1 pb-3 space-y-2 text-sm">
        <p className="text-[#16171A]">
          Currently assigned to <span className="font-semibold">{nameOf(request.technicianId)}</span>.
        </p>
        <p className="text-[#6B6D75]">
          This request will go back to "New" and will need to be assigned again. This only works if the
          technician hasn't started the job yet.
        </p>
      </div>
    </ReusableModal>
  );
}

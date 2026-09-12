import ReusableModal from '@/Components/ui/CustomUi/ReuseableModal';
// TODO: wire to useUpdateRequestMutation once the endpoint exists.
// import { useUpdateRequestMutation } from '@/redux/features/requests/requestsApi';
// import tryCatchWrapper from '@/utils/tryCatchWrapper';

interface Props {
  open: boolean;
  onClose: () => void;
  customerName: string;
  poolName: string;
  technicianName: string;
  onConfirmCancel: () => void;
}

export default function CancelAssignmentModal({
  open,
  onClose,
  customerName,
  poolName,
  technicianName,
  onConfirmCancel,
}: Props) {
  // TODO: wire to useUpdateRequestMutation once the endpoint exists.
  // const [updateRequest] = useUpdateRequestMutation();

  const handleConfirm = () => {
    onConfirmCancel();
    onClose();
  };

  const footer = (
    <div className="flex w-full gap-3 justify-end pt-2">
      <button
        onClick={onClose}
        className="text-sm font-medium px-4 rounded-lg cursor-pointer transition-colors"
        style={{
          height: 40,
          backgroundColor: '#FFFFFF',
          border: '1px solid #E8E8E4',
          color: '#3A3B40',
        }}
      >
        Keep assignment
      </button>
      <button
        onClick={handleConfirm}
        className="text-sm font-medium px-4 rounded-lg cursor-pointer transition-colors bg-[#D6493C] hover:bg-[#C23C30] text-white"
        style={{ height: 40 }}
      >
        Cancel assignment
      </button>
    </div>
  );

  return (
    <ReusableModal
      title="Cancel this assignment?"
      description={`${customerName} · ${poolName}`}
      open={open}
      onOpenChange={(val) => !val && onClose()}
      maxWidth="sm:max-w-[440px]"
      footer={footer}
    >
      <div className="pt-1 pb-3 space-y-2 text-sm">
        <p className="text-[#16171A]">
          Currently assigned to <span className="font-semibold">{technicianName}</span>.
        </p>
        <p className="text-[#6B6D75]">
          This request will go back to "New" and will need to be assigned again.
        </p>
      </div>
    </ReusableModal>
  );
}


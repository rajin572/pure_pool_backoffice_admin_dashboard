import ReusableModal from '@/Components/ui/CustomUi/ReuseableModal';
import { Button } from '@/Components/ui/button';
import { AlertCircle } from 'lucide-react';
import { ITechnicianDetail } from '@/types';

// TODO: wire to useDeleteTechnicianMutation once the endpoint exists.
/*
import { useDeleteTechnicianMutation } from '@/redux/features/technicians/techniciansApi';
import tryCatchWrapper from '@/utils/tryCatchWrapper';
*/

interface RemoveTechnicianModalProps {
  open: boolean;
  onClose: () => void;
  technician: ITechnicianDetail;
  onRemoved?: () => void;
}

export default function RemoveTechnicianModal({
  open,
  onClose,
  technician,
  onRemoved,
}: RemoveTechnicianModalProps) {
  // TODO: wire to useDeleteTechnicianMutation once the endpoint exists.
  /*
  const [deleteTechnician, { isLoading }] = useDeleteTechnicianMutation();
  */
  const isLoading = false;

  const handleConfirm = async () => {
    // TODO: wire to useDeleteTechnicianMutation once the endpoint exists.
    /*
    const res = await tryCatchWrapper(
      deleteTechnician,
      { id: technician.id },
      { toastLoadingMessage: 'Removing technician...', toastSuccessMessage: 'Technician removed successfully' }
    );
    if (res?.success) {
      onRemoved?.();
      onClose();
    }
    */

    onRemoved?.();
    onClose();
  };

  return (
    <ReusableModal
      open={open}
      onOpenChange={(isOpen) => !isOpen && onClose()}
      title={`Remove ${technician.name}?`}
      description="They won't be able to sign in and won't appear when assigning work."
      maxWidth="sm:max-w-[440px]"
    >
      <div className="space-y-4">

        {/* Amber Alert Box */}
        <div className="bg-[#FFF8E7] border border-[#FDE68A] rounded-xl p-3 flex items-start gap-2.5 text-xs text-[#92400E]">
          <AlertCircle className="size-4 shrink-0 mt-0.5 text-[#D97706]" />
          <span>
            {technician.name} has{' '}
            <strong className="font-semibold">6 visits booked</strong>. These
            will become unassigned.
          </span>
        </div>

        <p className="text-xs text-[#8E8F96] leading-relaxed">
          Past visit records will be kept so old visits still show who did them.
        </p>

        {/* Action Buttons */}
        <div className="flex items-center justify-end gap-3 pt-3 border-t border-[#F0F0F2]">
          <Button
            type="button"
            variant="outline"
            onClick={onClose}
            className="h-9 px-5 rounded-lg text-xs font-medium text-[#4A4B53] border-[#E4E4E7] hover:bg-[#F5F5F7] cursor-pointer"
          >
            Cancel
          </Button>
          <Button
            type="button"
            disabled={isLoading}
            onClick={handleConfirm}
            className="h-9 px-5 rounded-lg text-xs font-medium bg-[#DC2626] hover:bg-[#B91C1C] text-white cursor-pointer"
          >
            {isLoading ? 'Removing...' : 'Remove'}
          </Button>
        </div>
      </div>
    </ReusableModal>
  );
}

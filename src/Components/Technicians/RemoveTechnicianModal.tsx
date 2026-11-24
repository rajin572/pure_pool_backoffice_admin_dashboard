import { useState } from 'react';
import ReusableModal from '@/Components/ui/CustomUi/ReuseableModal';
import { Button } from '@/Components/ui/button';
import { AlertCircle } from 'lucide-react';
import { ITechnicianProfile } from '@/types';
import { useGetAvailabilityImpactQuery, useRemoveTechnicianMutation } from '@/redux/features/technicians/techniciansApi';
import tryCatchWrapper from '@/utils/tryCatchWrapper';

interface RemoveTechnicianModalProps {
  open: boolean;
  onClose: () => void;
  technician: ITechnicianProfile;
  onRemoved?: () => void;
}

export default function RemoveTechnicianModal({ open, onClose, technician, onRemoved }: RemoveTechnicianModalProps) {
  const [reassign, setReassign] = useState(true);
  const [removeTechnician, { isLoading }] = useRemoveTechnicianMutation();
  const { data: impactData } = useGetAvailabilityImpactQuery({ id: technician._id }, { skip: !open });
  const bookedVisits = impactData?.data?.bookedVisits ?? 0;

  const handleConfirm = async () => {
    const res = await tryCatchWrapper(
      removeTechnician,
      { params: { id: technician._id }, body: { action: reassign ? 'REASSIGN' : 'LEAVE_UNASSIGNED' } },
      { toastLoadingMessage: 'Removing technician...', toastSuccessMessage: 'Technician removed successfully' }
    );
    if (res?.success) {
      onRemoved?.();
      onClose();
    }
  };

  return (
    <ReusableModal
      open={open}
      onOpenChange={(isOpen) => !isOpen && onClose()}
      title={`Remove ${technician.userId?.name}?`}
      description="They won't be able to sign in and won't appear when assigning work."
      maxWidth="sm:max-w-[440px]"
    >
      <div className="space-y-4">
        <div className="bg-[#FFF8E7] border border-[#FDE68A] rounded-xl p-3 flex items-start gap-2.5 text-xs text-[#92400E]">
          <AlertCircle className="size-4 shrink-0 mt-0.5 text-[#D97706]" />
          <span>
            {technician.userId?.name} has <strong className="font-semibold">{bookedVisits} visits booked</strong>.
            {reassign ? " We'll try to move them to other technicians." : ' These will become unassigned.'}
          </span>
        </div>

        <label className="flex items-center gap-2 text-xs text-[#1A1A1E] cursor-pointer">
          <input
            type="checkbox"
            checked={reassign}
            onChange={(e) => setReassign(e.target.checked)}
            className="accent-[#1668D6] size-3.5 cursor-pointer"
          />
          <span>Try to reassign their booked visits to other technicians</span>
        </label>

        <p className="text-xs text-[#8E8F96] leading-relaxed">
          Past visit records will be kept so old visits still show who did them.
        </p>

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

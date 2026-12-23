import { useState } from 'react';
import ReusableModal from '@/Components/ui/CustomUi/ReuseableModal';
import SpinLoader from '@/Components/ui/CustomUi/SpinLoader';
import { Button } from '@/Components/ui/button';
import tryCatchWrapper from '@/utils/tryCatchWrapper';
import { useUpdateWarrantyClaimMutation } from '@/redux/features/warranty/warrantyApi';
import { useGetVisitsQuery } from '@/redux/features/visits/visitsApi';
import { apiErrorMessage } from './warrantyHelpers';

const input = 'h-10 rounded-lg border border-[#E8E8E4] bg-white px-3 text-sm text-[#1A1A1E] outline-none focus:border-[#1668D6]';

/** Link the visit that repairs the machine, or remove the link (`visitId` on `PATCH /warranty-claims/:id`). */
export default function LinkVisitModal({
  claimId,
  poolId,
  currentVisitId,
  onClose,
}: {
  claimId: string;
  poolId: string;
  currentVisitId?: string;
  onClose: () => void;
}) {
  const [visitId, setVisitId] = useState(currentVisitId ?? '');
  const [update, { isLoading }] = useUpdateWarrantyClaimMutation();
  const { data, isFetching, isError, error } = useGetVisitsQuery({ poolId, sort: 'desc', limit: 50 });
  const visits = data?.data ?? [];

  const save = async (next: string | null) => {
    const res = await tryCatchWrapper(
      update,
      { params: { id: claimId }, body: { visitId: next } },
      { toastLoadingMessage: 'Saving...', toastSuccessMessage: next ? 'Visit linked' : 'Visit unlinked' },
    );
    if (res?.success) onClose();
  };

  return (
    <ReusableModal
      open
      onOpenChange={(o) => !o && !isLoading && onClose()}
      title="Link a visit"
      description="The visit of this pool that checks or repairs the machine."
      maxWidth="sm:max-w-[500px]"
      footer={
        <>
          <Button variant="outline" onClick={onClose} disabled={isLoading}>
            Cancel
          </Button>
          {currentVisitId && (
            <Button variant="outline" onClick={() => save(null)} disabled={isLoading}>
              Remove link
            </Button>
          )}
          <Button onClick={() => save(visitId)} disabled={!visitId || visitId === currentVisitId || isLoading}>
            {isLoading ? 'Saving...' : 'Link visit'}
          </Button>
        </>
      }
    >
      {isFetching ? (
        <div className="py-8 flex justify-center">
          <SpinLoader />
        </div>
      ) : isError ? (
        <div className="text-sm text-[#D6493C]">{apiErrorMessage(error, 'Could not load the visits of this pool.')}</div>
      ) : visits.length === 0 ? (
        <div className="text-sm text-[#6B6D75]">This pool has no visits yet. Schedule one first.</div>
      ) : (
        <select value={visitId} onChange={(e) => setVisitId(e.target.value)} className={`${input} w-full`}>
          <option value="">Choose a visit</option>
          {visits.map((v) => (
            <option key={v._id} value={v._id}>
              {new Date(v.scheduledAt).toLocaleDateString()} · {v.title || v.type} ({v.status.toLowerCase().replace('_', ' ')})
            </option>
          ))}
        </select>
      )}
    </ReusableModal>
  );
}

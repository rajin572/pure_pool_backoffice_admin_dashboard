import { useState } from 'react';
import ReusableModal from '@/Components/ui/CustomUi/ReuseableModal';
import SpinLoader from '@/Components/ui/CustomUi/SpinLoader';
import { Button } from '@/Components/ui/button';
import { cn } from '@/lib/utils';
import tryCatchWrapper from '@/utils/tryCatchWrapper';
import { formetDateAndTime } from '@/utils/dateFormet';
import { useGetVisitsQuery } from '@/redux/features/visits/visitsApi';
import { useIssueRepairBalanceMutation } from '@/redux/features/quotes/quotesApi';
import type { IQuote } from '@/types';

interface Props {
  quote: IQuote;
  onClose: () => void;
}

const poolIdOf = (q: IQuote) => (q.poolId && typeof q.poolId === 'object' ? q.poolId._id : q.poolId);

/**
 * `POST /quotes/:id/repair-balance` needs a COMPLETED repair visit linked to this quote
 * (backend: same pool, same `quoteId`, type REPAIR). `GET /visits` cannot filter by quote,
 * so we ask for the pool's completed repairs and keep the ones carrying this quote's id.
 */
export default function IssueRepairBalanceModal({ quote, onClose }: Props) {
  const [picked, setPicked] = useState<string>('');
  const { data, isLoading, isError, error, refetch } = useGetVisitsQuery({
    poolId: poolIdOf(quote),
    type: 'REPAIR',
    status: 'COMPLETED',
    limit: 100,
  });
  const [issue, { isLoading: isIssuing }] = useIssueRepairBalanceMutation();

  const visits = (data?.data ?? []).filter((v) => v.quoteId === quote._id);
  // A single candidate is pre-selected so the common case is one click.
  const selected = picked || (visits.length === 1 ? visits[0]._id : '');
  const errorText =
    (error as { data?: { error?: { message?: string } } } | undefined)?.data?.error?.message ??
    "We couldn't load the repair visits.";

  const handleIssue = async () => {
    const res = await tryCatchWrapper(
      issue,
      { params: { id: quote._id }, body: { repairVisitId: selected } },
      { toastLoadingMessage: 'Issuing balance invoice...', toastSuccessMessage: 'Balance invoice issued' },
    );
    if (res?.success) onClose();
  };

  return (
    <ReusableModal
      open
      onOpenChange={(o) => !o && onClose()}
      title="Issue balance invoice"
      description="Pick the completed repair visit this balance is for. The customer is invoiced the remaining part of the quote."
      maxWidth="sm:max-w-[560px]"
      footer={
        <>
          <Button variant="outline" onClick={onClose} disabled={isIssuing}>
            Cancel
          </Button>
          <Button onClick={handleIssue} disabled={!selected || isIssuing}>
            {isIssuing ? 'Issuing...' : 'Issue balance invoice'}
          </Button>
        </>
      }
    >
      {isLoading ? (
        <div className="py-8 flex justify-center">
          <SpinLoader />
        </div>
      ) : isError ? (
        <div className="py-6 text-center text-sm text-[#6B6D75]">
          <p>{errorText}</p>
          <button type="button" onClick={refetch} className="mt-2 font-medium text-[#1668D6] cursor-pointer">
            Try again
          </button>
        </div>
      ) : visits.length === 0 ? (
        <p className="py-6 text-center text-sm text-[#6B6D75]">
          No completed repair visit is linked to this quote yet. The balance can be issued once the repair visit is completed.
        </p>
      ) : (
        <div className="flex flex-col gap-2">
          {visits.map((v) => {
            const tech = typeof v.technicianId === 'object' && v.technicianId ? v.technicianId.name : null;
            return (
              <button
                key={v._id}
                type="button"
                onClick={() => setPicked(v._id)}
                className={cn(
                  'text-left rounded-lg border px-4 py-3 transition-colors cursor-pointer',
                  selected === v._id
                    ? 'bg-[#EEF4FD] border-[#1668D6]'
                    : 'bg-white border-[#E8E8E4] hover:border-[#C9C9C2]',
                )}
              >
                <span className="block text-sm font-medium text-[#16171A]">{v.title || 'Repair visit'}</span>
                <span className="block text-xs text-[#6B6D75] mt-0.5">
                  {formetDateAndTime(v.completedAt || v.scheduledAt)}
                  {tech ? ` · ${tech}` : ''}
                </span>
              </button>
            );
          })}
        </div>
      )}
    </ReusableModal>
  );
}

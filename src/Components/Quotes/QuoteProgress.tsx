import { Link } from 'react-router-dom';
import { Check, Circle } from 'lucide-react';
import { useGetContractByIdQuery } from '@/redux/features/contracts/contractsApi';
import type { IQuote } from '@/types';

const INVOICE_LABEL: Record<string, string> = {
  ISSUED: 'Issued, not paid yet',
  OVERDUE: 'Overdue, not paid yet',
  PARTIALLY_PAID: 'Partly paid',
  PAID: 'Paid',
  VOID: 'Voided',
};

function Step({ done, title, detail, to }: { done: boolean; title: string; detail: string; to?: string }) {
  return (
    <div className="flex items-start gap-3">
      <div
        className={`mt-0.5 size-5 shrink-0 rounded-full flex items-center justify-center ${
          done ? 'bg-[#0F9F6E] text-white' : 'bg-[#F4F4F2] text-[#9A9CA3]'
        }`}
      >
        {done ? <Check size={12} strokeWidth={3} /> : <Circle size={8} />}
      </div>
      <div className="flex-1 min-w-0">
        <div className="text-sm font-medium text-[#16171A]">{title}</div>
        <div className="text-sm text-[#6B6D75]">
          {detail}
          {to ? (
            <>
              {' · '}
              <Link to={to} className="text-[#1668D6] hover:underline">
                Open
              </Link>
            </>
          ) : null}
        </div>
      </div>
    </div>
  );
}

/** Where an accepted installation quote stands: contract signature, then invoice payment. */
export function QuoteProgress({ quote }: { quote: IQuote }) {
  const { data, isFetching, isError } = useGetContractByIdQuery(quote.contractId as string, {
    skip: !quote.contractId,
    refetchOnMountOrArgChange: true,
  });
  const contract = data?.data;
  const invoice = contract && typeof contract.invoiceId === 'object' && contract.invoiceId ? contract.invoiceId : null;
  const signed = !!contract && ['SIGNED', 'ACTIVE'].includes(contract.status);
  const paid = invoice?.status === 'PAID';

  return (
    <div>
      <div className="text-xs font-semibold uppercase tracking-wider mb-2 text-[#9A9CA3]">WHAT THE CUSTOMER HAS DONE</div>
      <div className="p-4 rounded-xl bg-[#FAFAF9] border border-[#E8E8E4] space-y-3">
        <Step
          done
          title="Quote accepted"
          detail={`${quote.acceptedAt ? new Date(quote.acceptedAt).toLocaleString([], { dateStyle: 'short', timeStyle: 'short' }) : 'Accepted'}${quote.acceptedSnapshot?.terms ? ' · terms and conditions accepted' : ''}`}
        />
        {isFetching ? (
          <div className="text-sm text-[#9A9CA3]">Checking the contract...</div>
        ) : isError || !contract ? (
          <div className="text-sm text-[#D6493C]">Could not load the contract.</div>
        ) : (
          <>
            <Step
              done={signed}
              title={signed ? 'Contract signed' : 'Contract not signed yet'}
              detail={
                signed && contract.signedAt
                  ? new Date(contract.signedAt).toLocaleString([], { dateStyle: 'short', timeStyle: 'short' })
                  : `${contract.number ?? 'Contract'} is waiting for the customer's signature`
              }
              to={`/admin/contracts/${contract._id}`}
            />
            <Step
              done={paid}
              title={paid ? 'Invoice paid' : 'Invoice not paid yet'}
              detail={
                invoice
                  ? `${invoice.number ?? 'Invoice'} · ${INVOICE_LABEL[invoice.status] ?? invoice.status} · €${invoice.total.toFixed(2)}`
                  : 'The invoice is issued after the customer signs'
              }
              to={invoice ? `/admin/invoices/${invoice._id}` : undefined}
            />
          </>
        )}
      </div>
    </div>
  );
}

export default QuoteProgress;

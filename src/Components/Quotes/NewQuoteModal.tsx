import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import ReusableModal from '@/Components/ui/CustomUi/ReuseableModal';
import { Button } from '@/Components/ui/button';
import { cn } from '@/lib/utils';
import tryCatchWrapper from '@/utils/tryCatchWrapper';
import { useGetCustomerByIdQuery, useGlobalSearchQuery } from '@/redux/features/customers/customersApi';
import { useCreateQuoteMutation } from '@/redux/features/quotes/quotesApi';
import type { TQuoteKind } from '@/types';

const KINDS: { kind: TQuoteKind; label: string; hint: string }[] = [
  { kind: 'INSTALLATION', label: 'Plan and installation', hint: 'A maintenance plan (e.g. Balance, Infinity)' },
  { kind: 'REPAIR', label: 'Repair', hint: 'Parts and labour' },
  { kind: 'EXTRA', label: 'Extra service', hint: 'Extra visit, cleaning, products…' },
  { kind: 'OTHER', label: 'Other', hint: 'Anything else' },
];

const input = 'h-10 rounded-lg border border-[#E8E8E4] bg-white px-3 text-sm text-[#1A1A1E] outline-none focus:border-[#1668D6]';

/**
 * Quotes page "New quote" (client document, 22 December 2026): a quote for any service. It is created
 * empty, then priced on its own page (lines, discount, plan), saved as a draft or sent.
 */
export default function NewQuoteModal({ onClose }: { onClose: () => void }) {
  const navigate = useNavigate();
  const [search, setSearch] = useState('');
  const [query, setQuery] = useState('');
  const [customer, setCustomer] = useState<{ _id: string; name: string; email: string } | null>(null);
  const [poolId, setPoolId] = useState('');
  const [kind, setKind] = useState<TQuoteKind>('INSTALLATION');
  const [title, setTitle] = useState('');
  useEffect(() => {
    const t = setTimeout(() => setQuery(search.trim()), 350);
    return () => clearTimeout(t);
  }, [search]);
  const { data: found, isFetching: searching } = useGlobalSearchQuery(query, { skip: query.length < 2 });
  // currentData (not data): while another customer loads, `data` still holds the previous customer's pools.
  const { currentData: detail, isFetching: loadingPools } = useGetCustomerByIdQuery(customer?._id ?? '', {
    skip: !customer,
  });
  const pools = detail?.data?.pools ?? [];
  useEffect(() => {
    if (pools.length === 1) setPoolId(pools[0]._id);
  }, [pools]);
  const poolOk = !!poolId && pools.some((p) => p._id === poolId);
  const [createQuote, { isLoading }] = useCreateQuoteMutation();

  const handleCreate = async () => {
    const res = await tryCatchWrapper(
      createQuote,
      { body: { poolId, kind, ...(title.trim() ? { title: title.trim() } : {}) } },
      { toastLoadingMessage: 'Creating quote...', toastSuccessMessage: 'Quote created: add the prices' }
    );
    if (res?.success) {
      onClose();
      navigate(`/admin/quotes/${res.data._id}`);
    }
  };

  return (
    <ReusableModal
      open
      onOpenChange={(o) => !o && onClose()}
      title="New quote"
      description="Choose the customer and pool. You add the prices on the next page."
      maxWidth="sm:max-w-[600px]"
      footer={
        <>
          <Button variant="outline" onClick={onClose} disabled={isLoading}>
            Cancel
          </Button>
          <Button onClick={handleCreate} disabled={!poolOk || isLoading}>
            Continue to prices
          </Button>
        </>
      }
    >
      <div className="flex flex-col gap-5">
        <div className="flex flex-col gap-2">
          <span className="text-xs font-medium text-[#6B6D75]">Customer</span>
          {customer ? (
            <div className="flex items-center justify-between gap-3 rounded-lg border border-[#E8E8E4] px-3 py-2">
              <span className="text-sm">
                <span className="font-medium text-[#16171A]">{customer.name}</span>
                <span className="text-[#6B6D75]"> · {customer.email}</span>
              </span>
              <button
                type="button"
                onClick={() => {
                  setCustomer(null);
                  setPoolId('');
                }}
                className="text-xs font-medium text-[#1668D6] cursor-pointer shrink-0"
              >
                Change
              </button>
            </div>
          ) : (
            <>
              <input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search by name or email"
                autoFocus
                className={input}
              />
              {searching && <span className="text-xs text-[#6B6D75]">Searching…</span>}
              {!searching && query.length >= 2 && (found?.data?.customers ?? []).length === 0 && (
                <span className="text-xs text-[#6B6D75]">No customers found.</span>
              )}
              {(found?.data?.customers ?? []).length > 0 && (
                <div className="flex flex-col rounded-lg border border-[#E8E8E4] divide-y divide-[#F0F0EE] overflow-hidden max-h-56 overflow-y-auto">
                  {(found?.data?.customers ?? []).map((c) => (
                    <button
                      key={c._id}
                      type="button"
                      onClick={() => {
                        setCustomer(c);
                        setSearch('');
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

        {customer && (
          <label className="flex flex-col gap-2">
            <span className="text-xs font-medium text-[#6B6D75]">Pool</span>
            {loadingPools ? (
              <span className="text-xs text-[#6B6D75]">Loading pools…</span>
            ) : pools.length === 0 ? (
              <span className="text-xs text-[#D6493C]">This customer has no pool yet.</span>
            ) : (
              <select value={poolId} onChange={(e) => setPoolId(e.target.value)} className={input}>
                <option value="">Choose a pool</option>
                {pools.map((p) => (
                  <option key={p._id} value={p._id}>
                    {p.name}
                  </option>
                ))}
              </select>
            )}
          </label>
        )}

        <div className="flex flex-col gap-2">
          <span className="text-xs font-medium text-[#6B6D75]">What is the quote for?</span>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            {KINDS.map((k) => (
              <button
                key={k.kind}
                type="button"
                onClick={() => setKind(k.kind)}
                className={cn(
                  'text-left rounded-lg border px-3 py-2.5 cursor-pointer transition-colors',
                  kind === k.kind ? 'border-[#1668D6] bg-[#EEF4FD]' : 'border-[#E8E8E4] hover:bg-[#FAFAF9]'
                )}
              >
                <div className={cn('text-sm font-medium', kind === k.kind ? 'text-[#1668D6]' : 'text-[#16171A]')}>
                  {k.label}
                </div>
                <div className="text-xs text-[#6B6D75]">{k.hint}</div>
              </button>
            ))}
          </div>
        </div>

        <label className="flex flex-col gap-2">
          <span className="text-xs font-medium text-[#6B6D75]">Title (optional)</span>
          <input
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            maxLength={200}
            placeholder="e.g. Infinity plan with installation"
            className={input}
          />
        </label>
      </div>
    </ReusableModal>
  );
}

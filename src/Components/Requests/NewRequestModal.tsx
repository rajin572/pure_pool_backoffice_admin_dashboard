import { useEffect, useState } from 'react';
import ReusableModal from '@/Components/ui/CustomUi/ReuseableModal';
import SpinLoader from '@/Components/ui/CustomUi/SpinLoader';
import { Button } from '@/Components/ui/button';
import { cn } from '@/lib/utils';
import tryCatchWrapper from '@/utils/tryCatchWrapper';
import { useGetPoolsQuery } from '@/redux/features/pools/poolsApi';
import { useCreateRequestMutation } from '@/redux/features/requests/requestsApi';
import { REQUEST_KIND_LABEL } from '@/types';
import type { IPoolListItem, TRequestKind, TRequestUrgency } from '@/types';

const URGENCY_LABEL: Record<TRequestUrgency, string> = {
  LOW: 'Low',
  NORMAL: 'Normal',
  HIGH: 'High',
  URGENT: 'Urgent',
  EMERGENCY: 'Emergency',
};

const customerName = (p: IPoolListItem) => (p.customerId && typeof p.customerId === 'object' ? p.customerId.name : '');
const addressOf = (p: IPoolListItem) =>
  p.propertyId && typeof p.propertyId === 'object' ? [p.propertyId.address, p.propertyId.city].filter(Boolean).join(', ') : '';

/** Office opens a request for a customer who phoned in (`POST /service-requests`). */
export default function NewRequestModal({ onClose }: { onClose: () => void }) {
  const [search, setSearch] = useState('');
  const [debounced, setDebounced] = useState('');
  const [pool, setPool] = useState<IPoolListItem | null>(null);
  const [kind, setKind] = useState<TRequestKind>('EQUIPMENT');
  const [urgency, setUrgency] = useState<TRequestUrgency>('NORMAL');
  const [description, setDescription] = useState('');

  useEffect(() => {
    const t = setTimeout(() => setDebounced(search.trim()), 350);
    return () => clearTimeout(t);
  }, [search]);

  const { data, isFetching, isError } = useGetPoolsQuery({ search: debounced, limit: 8 }, { skip: debounced.length < 1 });
  const results = data?.data ?? [];
  const [createRequest, { isLoading }] = useCreateRequestMutation();

  const canSave = !!pool && description.trim().length > 0 && !isLoading;

  const handleSave = async () => {
    if (!pool) return;
    const res = await tryCatchWrapper(
      createRequest,
      { body: { poolId: pool._id, kind, urgency, description: description.trim() } },
      { toastLoadingMessage: 'Creating request...', toastSuccessMessage: 'Request created' },
    );
    if (res?.success) onClose();
  };

  const field = 'h-10 rounded-lg border border-[#E8E8E4] bg-white px-3 text-sm text-[#1A1A1E]';
  const label = 'text-xs font-medium text-[#6B6D75]';

  return (
    <ReusableModal
      open
      onOpenChange={(o) => !o && !isLoading && onClose()}
      title="New request"
      description="Enter a request for a customer who contacted the office."
      maxWidth="sm:max-w-[560px]"
      footer={
        <>
          <Button variant="outline" onClick={onClose} disabled={isLoading}>
            Cancel
          </Button>
          <Button onClick={handleSave} disabled={!canSave}>
            {isLoading ? 'Creating...' : 'Create request'}
          </Button>
        </>
      }
    >
      <div className="flex flex-col gap-4">
        <div className="flex flex-col gap-2">
          <span className={label}>Customer's pool</span>
          {pool ? (
            <div className="flex items-center justify-between gap-3 rounded-lg border border-[#1668D6] bg-[#EEF4FD] px-4 py-3">
              <div className="min-w-0">
                <div className="text-sm font-medium text-[#16171A] truncate">{customerName(pool) || pool.name}</div>
                <div className="text-xs text-[#6B6D75] truncate">
                  {pool.name}
                  {addressOf(pool) ? ` · ${addressOf(pool)}` : ''}
                </div>
              </div>
              <button type="button" onClick={() => setPool(null)} className="text-xs font-medium text-[#1668D6] cursor-pointer shrink-0">
                Change
              </button>
            </div>
          ) : (
            <>
              <input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search by customer or pool name"
                className={field}
              />
              {isFetching && (
                <div className="py-4 flex justify-center">
                  <SpinLoader />
                </div>
              )}
              {isError && <p className="text-xs text-[#D6493C]">We couldn't search pools. Please try again.</p>}
              {!isFetching && !isError && debounced && results.length === 0 && (
                <p className="text-xs text-[#6B6D75]">No pools found for "{debounced}".</p>
              )}
              {!isFetching && results.length > 0 && (
                <div className="flex flex-col rounded-lg border border-[#E8E8E4] divide-y divide-[#F0F0EE] overflow-hidden">
                  {results.map((p) => (
                    <button
                      key={p._id}
                      type="button"
                      onClick={() => setPool(p)}
                      className="text-left px-4 py-2.5 hover:bg-[#FAFAF9] cursor-pointer"
                    >
                      <span className="block text-sm font-medium text-[#16171A]">{customerName(p) || p.name}</span>
                      <span className="block text-xs text-[#6B6D75]">
                        {p.name}
                        {addressOf(p) ? ` · ${addressOf(p)}` : ''}
                      </span>
                    </button>
                  ))}
                </div>
              )}
            </>
          )}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <label className="flex flex-col gap-2">
            <span className={label}>What they need</span>
            <select value={kind} onChange={(e) => setKind(e.target.value as TRequestKind)} className={field}>
              {(Object.keys(REQUEST_KIND_LABEL) as TRequestKind[]).map((k) => (
                <option key={k} value={k}>
                  {REQUEST_KIND_LABEL[k]}
                </option>
              ))}
            </select>
          </label>
          <label className="flex flex-col gap-2">
            <span className={label}>Urgency</span>
            <select value={urgency} onChange={(e) => setUrgency(e.target.value as TRequestUrgency)} className={field}>
              {(Object.keys(URGENCY_LABEL) as TRequestUrgency[]).map((u) => (
                <option key={u} value={u}>
                  {URGENCY_LABEL[u]}
                </option>
              ))}
            </select>
          </label>
        </div>
        {(urgency === 'URGENT' || urgency === 'EMERGENCY' || kind === 'EMERGENCY') && (
          <p className={cn('text-xs rounded-lg px-3 py-2 bg-[#FEF6E7] text-[#C77A0A]')}>
            Urgent and emergency requests also open an emergency in the Emergency list.
          </p>
        )}

        <label className="flex flex-col gap-2">
          <span className={label}>Description</span>
          <textarea
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            maxLength={8000}
            rows={4}
            placeholder="What the customer described…"
            className="rounded-lg border border-[#E8E8E4] bg-white px-3 py-2 text-sm text-[#1A1A1E] resize-y"
          />
        </label>
      </div>
    </ReusableModal>
  );
}

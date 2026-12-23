import { useEffect, useMemo, useState } from 'react';
import ReusableModal from '@/Components/ui/CustomUi/ReuseableModal';
import { Button } from '@/Components/ui/button';
import tryCatchWrapper from '@/utils/tryCatchWrapper';
import { parseAmount } from '@/utils/parseAmount';
import { useCreatePendingChargeMutation } from '@/redux/features/pendingCharges/pendingChargesApi';
import { useGetCustomerByIdQuery, useGlobalSearchQuery } from '@/redux/features/customers/customersApi';
import { useGetRequestsQuery } from '@/redux/features/requests/requestsApi';
import { useGetVisitsQuery } from '@/redux/features/visits/visitsApi';
import { useGetCatalogItemsQuery } from '@/redux/features/pricesServices/pricesServicesApi';
import { useGetSettingsQuery } from '@/redux/features/administration/administrationApi';

/** What the modal already knows when it is opened from a service request. */
export interface AddChargePreset {
  customer: { _id: string; name: string };
  poolId: string;
  requestId?: string;
  visitId?: string;
  description?: string;
}

const input = 'h-10 rounded-lg border border-[#E8E8E4] bg-white px-3 text-sm text-[#1A1A1E] outline-none focus:border-[#1668D6]';
const label = 'text-xs font-medium text-[#6B6D75]';
const PRICE_LIST_KINDS = ['SERVICE', 'PART', 'CHEMICAL'];
const euro = (n: number) => `€${n.toFixed(2)}`;
const idOf = (v: unknown) => (v && typeof v === 'object' ? (v as { _id: string })._id : (v as string | undefined)) || '';

/**
 * Pending charges "Add charge" and a request's "Charge for this" (client, 23 December 2026): bill an
 * extra service the customer asked for, linked to the request and/or the visit that did the work.
 * The charge waits in "Needs review", or is invoiced at once.
 */
export default function AddChargeModal({ preset, onClose }: { preset?: AddChargePreset; onClose: () => void }) {
  const [search, setSearch] = useState('');
  const [query, setQuery] = useState('');
  const [customer, setCustomer] = useState<{ _id: string; name: string } | null>(preset?.customer ?? null);
  const [poolId, setPoolId] = useState(preset?.poolId ?? '');
  const [requestId, setRequestId] = useState(preset?.requestId ?? '');
  const [visitId, setVisitId] = useState(preset?.visitId ?? '');
  const [catalogItemId, setCatalogItemId] = useState('');
  const [description, setDescription] = useState(preset?.description ?? '');
  const [quantity, setQuantity] = useState('1');
  const [unitPrice, setUnitPrice] = useState('');
  const [notes, setNotes] = useState('');
  const [createCharge, { isLoading }] = useCreatePendingChargeMutation();

  useEffect(() => {
    const t = setTimeout(() => setQuery(search.trim()), 350);
    return () => clearTimeout(t);
  }, [search]);
  const { data: found, isFetching: searching } = useGlobalSearchQuery(query, { skip: !!preset || query.length < 2 });
  // currentData: while another customer loads, `data` would still hold the previous customer's pools.
  const { currentData: detail, isFetching: loadingPools } = useGetCustomerByIdQuery(customer?._id ?? '', {
    skip: !customer || !!preset,
  });
  const pools = detail?.data?.pools ?? [];
  useEffect(() => {
    if (!preset && pools.length === 1) setPoolId(pools[0]._id);
  }, [pools, preset]);
  const poolOk = !!poolId && (!!preset || pools.some((p) => p._id === poolId));

  const { currentData: requestsData } = useGetRequestsQuery({ poolId, limit: 30 }, { skip: !poolOk || !!preset });
  // Any visit that is not cancelled: the work may be done, under way, or booked (a repair to bill).
  const { currentData: visitsData } = useGetVisitsQuery(
    { poolId, status: 'SCHEDULED,ASSIGNED,EN_ROUTE,IN_PROGRESS,SUBMITTED,COMPLETED', sort: 'desc', limit: 50 },
    { skip: !poolOk || !!preset }
  );
  const requests = requestsData?.data ?? [];
  const visits = visitsData?.data ?? [];
  const { data: catalogData } = useGetCatalogItemsQuery({});
  // The VAT the invoice will use (Administration › Business policies › Invoices).
  const { data: settings } = useGetSettingsQuery();
  const VAT = settings?.meta?.effectivePolicies?.invoiceDefaults?.taxRate ?? 21;
  const priceList = (catalogData?.data ?? []).filter((c) => c.active && PRICE_LIST_KINDS.includes(c.kind) && (c.unitPrice ?? 0) > 0);

  const qty = parseAmount(quantity);
  const price = parseAmount(unitPrice);
  const net = Number.isFinite(qty) && qty > 0 && Number.isFinite(price) ? Math.round(qty * price * 100) / 100 : 0;
  const problem = useMemo(() => {
    if (!poolOk) return 'Choose the customer and pool.';
    if (!description.trim()) return 'Write what the charge is for.';
    if (!(qty > 0)) return 'Enter a quantity.';
    if (!(price > 0)) return unitPrice.trim() ? `"${unitPrice}" is not a price.` : 'Enter the price.';
    return null;
  }, [poolOk, description, qty, price, unitPrice]);

  const pickCustomer = (c: { _id: string; name: string }) => {
    setCustomer(c);
    setSearch('');
    setPoolId('');
    setRequestId('');
    setVisitId('');
  };

  const pickRequest = (id: string) => {
    setRequestId(id);
    const r = requests.find((x) => x._id === id);
    if (!r) {
      setVisitId('');
      return;
    }
    // The request's own visit, or none: never keep the visit of a request picked before.
    setVisitId(idOf(r.visitId));
    if (!description.trim()) setDescription(r.title || r.description);
  };

  const pickPriceItem = (id: string) => {
    setCatalogItemId(id);
    const item = priceList.find((c) => c._id === id);
    if (!item) return;
    setDescription(item.name);
    setUnitPrice((item.unitPrice ?? 0).toFixed(2));
  };

  const save = async (invoiceNow: boolean) => {
    if (problem) return;
    const res = await tryCatchWrapper(
      createCharge,
      {
        body: {
          ...(preset ? {} : { poolId }),
          ...(requestId ? { requestId } : {}),
          ...(visitId ? { visitId } : {}),
          description: description.trim(),
          quantity: qty,
          unitPrice: price,
          ...(catalogItemId ? { catalogItemId } : {}),
          ...(notes.trim() ? { notes: notes.trim() } : {}),
          invoiceNow,
        },
      },
      {
        toastLoadingMessage: invoiceNow ? 'Adding and invoicing...' : 'Adding charge...',
        toastSuccessMessage: invoiceNow ? 'Charge added — invoice issued to the customer' : 'Charge added to "Needs review"',
      }
    );
    if (res?.success) onClose();
  };

  return (
    <ReusableModal
      open
      onOpenChange={(o) => !o && onClose()}
      title={preset ? 'Charge for this request' : 'Add charge'}
      description="An extra service to bill the customer. Prices are net of VAT."
      maxWidth="sm:max-w-[620px]"
      footer={
        <>
          <Button variant="outline" onClick={onClose} disabled={isLoading}>
            Cancel
          </Button>
          <Button variant="outline" onClick={() => save(false)} disabled={!!problem || isLoading}>
            Add for review
          </Button>
          <Button onClick={() => save(true)} disabled={!!problem || isLoading}>
            Add and invoice now
          </Button>
        </>
      }
    >
      <div className="flex flex-col gap-4">
        <div className="flex flex-col gap-1.5">
          <span className={label}>Customer</span>
          {customer ? (
            <div className="flex items-center justify-between gap-3 rounded-lg border border-[#E8E8E4] px-3 py-2">
              <span className="text-sm font-medium text-[#16171A]">{customer.name}</span>
              {!preset && (
                <button
                  type="button"
                  onClick={() => {
                    setCustomer(null);
                    setPoolId('');
                    setRequestId('');
                    setVisitId('');
                  }}
                  className="text-xs font-medium text-[#1668D6] cursor-pointer"
                >
                  Change
                </button>
              )}
            </div>
          ) : (
            <>
              <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search by name or email" className={input} autoFocus />
              {query.length >= 2 && (
                <div className="flex flex-col rounded-lg border border-[#E8E8E4] divide-y divide-[#F0F0EE] max-h-48 overflow-y-auto">
                  {searching ? (
                    <div className="px-3 py-2 text-sm text-[#6B6D75]">Searching...</div>
                  ) : (found?.data?.customers ?? []).length === 0 ? (
                    <div className="px-3 py-2 text-sm text-[#6B6D75]">No customer found.</div>
                  ) : (
                    (found?.data?.customers ?? []).map((c) => (
                      <button key={c._id} type="button" onClick={() => pickCustomer(c)} className="text-left px-3 py-2 text-sm hover:bg-[#FAFAF9] cursor-pointer">
                        <span className="font-medium text-[#16171A]">{c.name}</span>
                        <span className="text-[#6B6D75]"> · {c.email}</span>
                      </button>
                    ))
                  )}
                </div>
              )}
            </>
          )}
        </div>

        {customer && !preset && (
          <label className="flex flex-col gap-1.5">
            <span className={label}>Pool</span>
            {loadingPools ? (
              <span className="text-sm text-[#6B6D75]">Loading pools...</span>
            ) : pools.length === 0 ? (
              <span className="text-sm text-[#D6493C]">This customer has no pool.</span>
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

        {poolOk && !preset && (
          <div className="grid grid-cols-2 gap-3">
            <label className="flex flex-col gap-1.5">
              <span className={label}>Service request (optional)</span>
              <select value={requestId} onChange={(e) => pickRequest(e.target.value)} className={input}>
                <option value="">None</option>
                {requests.map((r) => (
                  <option key={r._id} value={r._id}>
                    {[r.number, r.title].filter(Boolean).join(' · ')}
                  </option>
                ))}
              </select>
            </label>
            <label className="flex flex-col gap-1.5">
              <span className={label}>Visit that did the work (optional)</span>
              <select value={visitId} onChange={(e) => setVisitId(e.target.value)} className={input}>
                <option value="">None</option>
                {visits.map((v) => (
                  <option key={v._id} value={v._id}>
                    {new Date(v.scheduledAt).toLocaleDateString()} · {v.title || v.type}
                    {v.status === 'COMPLETED' ? '' : ` (${v.status.toLowerCase().replace('_', ' ')})`}
                  </option>
                ))}
                {visitId && !visits.some((v) => v._id === visitId) && <option value={visitId}>Visit of this request</option>}
              </select>
            </label>
          </div>
        )}

        {priceList.length > 0 && (
          <label className="flex flex-col gap-1.5">
            <span className={label}>From the price list (optional)</span>
            <select value={catalogItemId} onChange={(e) => pickPriceItem(e.target.value)} className={input}>
              <option value="">Write it yourself</option>
              {priceList.map((c) => (
                <option key={c._id} value={c._id}>
                  {c.name} — {euro(c.unitPrice ?? 0)}
                </option>
              ))}
            </select>
          </label>
        )}

        <label className="flex flex-col gap-1.5">
          <span className={label}>What is it for?</span>
          <input value={description} onChange={(e) => setDescription(e.target.value)} maxLength={300} placeholder="e.g. Repair of the filter pump" className={input} />
        </label>

        <div className="grid grid-cols-3 gap-3">
          <label className="flex flex-col gap-1.5">
            <span className={label}>Quantity</span>
            <input value={quantity} onChange={(e) => setQuantity(e.target.value.replace(/[^0-9.,]/g, ''))} className={`${input} text-right tabular-nums`} />
          </label>
          <label className="flex flex-col gap-1.5">
            <span className={label}>Unit price (€)</span>
            <input
              value={unitPrice}
              onChange={(e) => setUnitPrice(e.target.value.replace(/[^0-9.,]/g, ''))}
              onBlur={() => Number.isFinite(price) && setUnitPrice(price.toFixed(2))}
              placeholder="0,00"
              className={`${input} text-right tabular-nums`}
            />
          </label>
          <div className="flex flex-col gap-1.5">
            <span className={label}>Total</span>
            <div className="h-10 flex flex-col justify-center text-right">
              <span className="text-sm font-semibold text-[#16171A] tabular-nums">{euro(net)}</span>
              <span className="text-[11px] text-[#6B6D75] tabular-nums">
                {euro(Math.round(net * (100 + VAT)) / 100)} with {VAT}% VAT
              </span>
            </div>
          </div>
        </div>

        <label className="flex flex-col gap-1.5">
          <span className={label}>Office note (optional, not shown to the customer)</span>
          <textarea value={notes} onChange={(e) => setNotes(e.target.value)} rows={2} maxLength={2000} className="rounded-lg border border-[#E8E8E4] bg-white px-3 py-2 text-sm outline-none focus:border-[#1668D6] resize-y" />
        </label>

        {problem && <div className="text-xs text-[#B54708] bg-[#FFF4E5] rounded-lg px-3 py-2">{problem}</div>}
      </div>
    </ReusableModal>
  );
}

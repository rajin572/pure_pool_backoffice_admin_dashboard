import { useState } from 'react';
import ReusableModal from '@/Components/ui/CustomUi/ReuseableModal';
import SpinLoader from '@/Components/ui/CustomUi/SpinLoader';
import { Button } from '@/Components/ui/button';
import { cn } from '@/lib/utils';
import tryCatchWrapper from '@/utils/tryCatchWrapper';
import { parseAmount } from '@/utils/parseAmount';
import {
  useAddStockMovementMutation,
  useCreateStockItemMutation,
  useGetStockItemsQuery,
  useGetStockMovementsQuery,
} from '@/redux/features/pricesServices/pricesServicesApi';
import type { IStockItem, IStockMovement } from '@/types';

const eur = (n: number) => `€${n.toLocaleString('en-GB', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
const th = 'py-3 px-4 font-medium text-xs uppercase tracking-wider text-[#6B6D75]';
const input = 'h-10 rounded-lg border border-[#E8E8E4] bg-white px-3 text-sm outline-none focus:border-[#1668D6]';
const MOVE_LABEL: Record<IStockMovement['type'], string> = { IN: 'Received', OUT: 'Sold', ADJUST: 'Count correction' };
const nameOf = (v: { name?: string } | string | null | undefined) => (v && typeof v === 'object' ? v.name : '') || '';

function MovementModal({ item, type, onClose }: { item: IStockItem; type: 'IN' | 'ADJUST'; onClose: () => void }) {
  const [quantity, setQuantity] = useState('');
  const [unitCost, setUnitCost] = useState(type === 'IN' && item.averageCost ? String(item.averageCost) : '');
  const [note, setNote] = useState('');
  const [addMovement, { isLoading }] = useAddStockMovementMutation();
  const qty = parseAmount(quantity);
  const cost = parseAmount(unitCost);
  const valid = type === 'IN' ? qty > 0 && Number.isInteger(qty) && cost >= 0 : Number.isInteger(qty) && qty !== 0;

  const save = async () => {
    const res = await tryCatchWrapper(
      addMovement,
      {
        params: { id: item._id },
        body: { type, quantity: qty, ...(type === 'IN' ? { unitCost: cost } : {}), ...(note.trim() ? { note: note.trim() } : {}) },
      },
      { toastLoadingMessage: 'Saving...', toastSuccessMessage: type === 'IN' ? 'Stock received' : 'Stock corrected' }
    );
    if (res?.success) onClose();
  };

  return (
    <ReusableModal
      open
      onOpenChange={(o) => !o && onClose()}
      title={type === 'IN' ? `Receive ${item.name}` : `Correct the count of ${item.name}`}
      description={
        type === 'IN'
          ? 'Units that arrived and what each one cost (net of VAT). The average cost is updated.'
          : `In stock now: ${item.quantity}. Type how many to add (e.g. 2) or take away (e.g. -1).`
      }
      maxWidth="sm:max-w-[460px]"
      footer={
        <>
          <Button variant="outline" onClick={onClose} disabled={isLoading}>
            Cancel
          </Button>
          <Button onClick={save} disabled={!valid || isLoading}>
            Save
          </Button>
        </>
      }
    >
      <div className="flex flex-col gap-4">
        <div className="grid grid-cols-2 gap-3">
          <label className="flex flex-col gap-1.5">
            <span className="text-xs font-medium text-[#6B6D75]">{type === 'IN' ? 'Units received' : 'Units (+ or −)'}</span>
            <input value={quantity} onChange={(e) => setQuantity(e.target.value.replace(/[^0-9.,-]/g, ''))} placeholder={type === 'IN' ? '5' : '-1'} className={input} />
          </label>
          {type === 'IN' && (
            <label className="flex flex-col gap-1.5">
              <span className="text-xs font-medium text-[#6B6D75]">Purchase cost per unit</span>
              <input value={unitCost} onChange={(e) => setUnitCost(e.target.value.replace(/[^0-9.,]/g, ''))} placeholder="€" className={input} />
            </label>
          )}
        </div>
        <label className="flex flex-col gap-1.5">
          <span className="text-xs font-medium text-[#6B6D75]">Note (optional)</span>
          <input value={note} onChange={(e) => setNote(e.target.value)} maxLength={500} placeholder={type === 'IN' ? 'Supplier, delivery note…' : 'Why the count changed'} className={input} />
        </label>
      </div>
    </ReusableModal>
  );
}

/**
 * Prices and services > Inventory (client document, 22 December 2026): ozone generators, pH dosing
 * pumps and other stock. Received units set the average cost; a paid plan takes its equipment out
 * automatically (Plans → Terms and costs → Equipment).
 */
export default function InventoryTab() {
  const { data, isLoading, isError, error, refetch } = useGetStockItemsQuery();
  const [page, setPage] = useState(1);
  const {
    data: moves,
    isLoading: movesLoading,
    isError: movesFailed,
    error: movesError,
  } = useGetStockMovementsQuery({ page, limit: 15 });
  const [createItem, { isLoading: creating }] = useCreateStockItemMutation();
  const [name, setName] = useState('');
  const [moving, setMoving] = useState<{ item: IStockItem; type: 'IN' | 'ADJUST' } | null>(null);
  const items = data?.data ?? [];
  const totalValue = items.reduce((n, i) => n + i.stockValue, 0);

  const add = async () => {
    const res = await tryCatchWrapper(createItem, { body: { name: name.trim() } }, { toastSuccessMessage: 'Item added' });
    if (res?.success) setName('');
  };

  if (isLoading) return <div className="h-64"><SpinLoader /></div>;
  if (isError)
    return (
      <div className="bg-white rounded-2xl border border-[#E8E8E4] p-8 text-center">
        <p className="text-sm text-[#344054]">
          {(error as { data?: { error?: { message?: string } } })?.data?.error?.message || 'Could not load the inventory.'}
        </p>
        <button type="button" onClick={() => refetch()} className="mt-3 text-sm font-medium text-[#1668D6] cursor-pointer">
          Try again
        </button>
      </div>
    );

  const totalMoves = moves?.meta?.total ?? 0;
  const pages = Math.max(1, Math.ceil(totalMoves / 15));

  return (
    <div className="flex flex-col gap-6">
      <div className="bg-white rounded-2xl border border-[#E8E8E4] overflow-x-auto">
        <table className="w-full text-sm min-w-[640px]">
          <thead>
            <tr className="border-b border-[#E8E8E4] text-left">
              <th className={th}>Item</th>
              <th className={`${th} text-right`}>In stock</th>
              <th className={`${th} text-right`}>Average cost</th>
              <th className={`${th} text-right`}>Stock value</th>
              <th className={th}></th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#F0F0EE]">
            {items.length === 0 && (
              <tr>
                <td colSpan={5} className="py-8 text-center text-[#6B6D75]">
                  No items yet. Add the ozone generator and the pH dosing pump below.
                </td>
              </tr>
            )}
            {items.map((i) => (
              <tr key={i._id}>
                <td className="py-3 px-4 font-medium text-[#16171A]">{i.name}</td>
                <td className={cn('py-3 px-4 text-right tabular-nums font-semibold', i.quantity <= 0 ? 'text-[#D6493C]' : 'text-[#16171A]')}>
                  {i.quantity}
                </td>
                <td className="py-3 px-4 text-right tabular-nums">{eur(i.averageCost)}</td>
                <td className="py-3 px-4 text-right tabular-nums">{eur(i.stockValue)}</td>
                <td className="py-3 px-4 text-right whitespace-nowrap">
                  <button type="button" onClick={() => setMoving({ item: i, type: 'IN' })} className="px-3 py-1 mr-2 text-xs rounded-lg bg-[#EEF4FD] text-[#1668D6] font-medium cursor-pointer">
                    Receive stock
                  </button>
                  <button type="button" onClick={() => setMoving({ item: i, type: 'ADJUST' })} className="px-3 py-1 text-xs border border-[#E5E7EB] rounded-lg text-[#1F2937] hover:bg-gray-50 font-medium cursor-pointer">
                    Correct count
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
          {items.length > 0 && (
            <tfoot>
              <tr className="border-t border-[#E8E8E4]">
                <td className="py-3 px-4 text-[#6B6D75]" colSpan={3}>
                  Total stock value
                </td>
                <td className="py-3 px-4 text-right tabular-nums font-semibold">{eur(totalValue)}</td>
                <td />
              </tr>
            </tfoot>
          )}
        </table>
        <div className="flex items-center gap-2 px-4 py-3 border-t border-[#E8E8E4]">
          <input value={name} onChange={(e) => setName(e.target.value)} maxLength={120} placeholder="New item, e.g. Ozone generator" className={`${input} h-9 flex-1 max-w-sm`} />
          <Button onClick={add} disabled={!name.trim() || creating}>
            Add item
          </Button>
        </div>
      </div>

      <div className="bg-white rounded-2xl border border-[#E8E8E4] overflow-x-auto">
        <div className="px-5 pt-4 pb-2 text-sm font-semibold text-[#16171A]">History</div>
        <table className="w-full text-sm min-w-[640px]">
          <thead>
            <tr className="border-b border-[#E8E8E4] text-left">
              <th className={th}>Date</th>
              <th className={th}>Item</th>
              <th className={th}>What</th>
              <th className={`${th} text-right`}>Units</th>
              <th className={`${th} text-right`}>Unit cost</th>
              <th className={th}>Note</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#F0F0EE]">
            {movesLoading ? (
              <tr>
                <td colSpan={6} className="py-6 text-center text-[#6B6D75]">Loading...</td>
              </tr>
            ) : movesFailed ? (
              <tr>
                <td colSpan={6} className="py-6 text-center text-[#D6493C]">
                  {(movesError as { data?: { error?: { message?: string } } })?.data?.error?.message || 'Could not load the stock history.'}
                </td>
              </tr>
            ) : (
              (moves?.data ?? []).length === 0 && (
                <tr>
                  <td colSpan={6} className="py-6 text-center text-[#6B6D75]">Nothing yet.</td>
                </tr>
              )
            )}
            {(moves?.data ?? []).map((m) => (
              <tr key={m._id}>
                <td className="py-2.5 px-4 text-[#6B6D75]">{new Date(m.createdAt).toLocaleDateString()}</td>
                <td className="py-2.5 px-4">{nameOf(m.stockItemId)}</td>
                <td className="py-2.5 px-4">
                  {MOVE_LABEL[m.type]}
                  {m.type === 'OUT' && m.contractId && typeof m.contractId === 'object' && (
                    <span className="text-xs text-[#6B6D75]">
                      {' '}
                      · {m.contractId.number}
                      {m.contractId.customerId?.name ? ` · ${m.contractId.customerId.name}` : ''}
                    </span>
                  )}
                </td>
                <td className={cn('py-2.5 px-4 text-right tabular-nums font-medium', m.quantity < 0 ? 'text-[#D6493C]' : 'text-[#0F9F6E]')}>
                  {m.quantity > 0 ? `+${m.quantity}` : m.quantity}
                </td>
                <td className="py-2.5 px-4 text-right tabular-nums">{eur(m.unitCost || 0)}</td>
                <td className="py-2.5 px-4 text-[#6B6D75]">{m.note || nameOf(m.createdBy) || '—'}</td>
              </tr>
            ))}
          </tbody>
        </table>
        {pages > 1 && (
          <div className="flex items-center justify-end gap-3 px-4 py-3 text-sm">
            <button type="button" disabled={page <= 1} onClick={() => setPage((p) => p - 1)} className="text-[#1668D6] disabled:text-[#C4C5CA] cursor-pointer">
              ‹ Previous
            </button>
            <span className="text-[#6B6D75]">
              {page} / {pages}
            </span>
            <button type="button" disabled={page >= pages} onClick={() => setPage((p) => p + 1)} className="text-[#1668D6] disabled:text-[#C4C5CA] cursor-pointer">
              Next ›
            </button>
          </div>
        )}
      </div>

      {moving && <MovementModal key={`${moving.item._id}-${moving.type}`} item={moving.item} type={moving.type} onClose={() => setMoving(null)} />}
    </div>
  );
}

import { useState } from 'react';
import SpinLoader from '@/Components/ui/CustomUi/SpinLoader';
import { cn } from '@/lib/utils';
import tryCatchWrapper from '@/utils/tryCatchWrapper';
import { parseAmount } from '@/utils/parseAmount';
import { toast } from 'sonner';
import {
  useGetCostSummaryQuery,
  useUpdateCatalogItemMutation,
  useUpdatePlanMutation,
} from '@/redux/features/pricesServices/pricesServicesApi';
import type { ICostProduct } from '@/types';

const KIND_LABEL: Record<string, string> = { PLAN: 'Plan', SERVICE: 'Service', PART: 'Part', CHEMICAL: 'Chemical' };
const eur = (n: number) => `€${n.toLocaleString('en-GB', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
const pct = (n: number | null) => (n === null ? '—' : `${n.toLocaleString('en-GB', { maximumFractionDigits: 1 })}%`);
const yearStart = () => `${new Date().getFullYear()}-01-01`;
// Local calendar date (toISOString would give yesterday between midnight and 01:00 in Spain).
const today = () => {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
};
const th = 'py-3 px-4 font-medium text-xs uppercase tracking-wider text-[#6B6D75]';

function Card({ label, value, tone }: { label: string; value: string; tone?: 'good' | 'bad' }) {
  return (
    <div className="rounded-xl border border-[#E8E8E4] bg-white px-4 py-3">
      <div className="text-xs text-[#6B6D75]">{label}</div>
      <div className={cn('text-xl font-semibold mt-0.5', tone === 'good' ? 'text-[#0F9F6E]' : tone === 'bad' ? 'text-[#D6493C]' : 'text-[#16171A]')}>
        {value}
      </div>
    </div>
  );
}

/** One editable cost cell: the catalog item's cost, or the plan's own cost (equipment is added on top). */
function CostCell({ product }: { product: ICostProduct }) {
  const own = product.kind === 'PLAN' ? product.ownCost ?? 0 : product.cost;
  const [value, setValue] = useState(own ? String(own) : '');
  const [updateItem] = useUpdateCatalogItemMutation();
  const [updatePlan] = useUpdatePlanMutation();
  const save = async () => {
    const next = value.trim() ? parseAmount(value) : 0;
    if (!Number.isFinite(next) || next < 0) {
      toast.error(`${product.name}: "${value}" is not a valid cost`);
      setValue(own ? String(own) : '');
      return;
    }
    if (next === own) return;
    const body = { costPrice: next };
    await tryCatchWrapper(product.kind === 'PLAN' ? updatePlan : updateItem, { params: { id: product.id }, body }, {
      toastLoadingMessage: 'Saving cost...',
      toastSuccessMessage: `${product.name}: cost saved`,
    });
  };
  return (
    <div className="flex flex-col items-end gap-0.5">
      <div className="relative flex items-center">
        <span className="absolute left-2 text-xs text-[#9A9CA3]">€</span>
        <input
          value={value}
          onChange={(e) => setValue(e.target.value.replace(/[^0-9.,]/g, ''))}
          onBlur={save}
          onKeyDown={(e) => e.key === 'Enter' && (e.target as HTMLInputElement).blur()}
          placeholder="0"
          className="w-24 h-8 rounded-lg border border-[#E8E8E4] bg-white pl-5 pr-2 text-sm text-right tabular-nums outline-none focus:border-[#1668D6]"
        />
      </div>
      {product.kind === 'PLAN' && !!product.equipmentCost && (
        <span className="text-[11px] text-[#9A9CA3]">+ {eur(product.equipmentCost)} equipment</span>
      )}
    </div>
  );
}

/**
 * Prices and services > Costs (client document, 22 December 2026): revenue, cost and profit of what
 * was sold, and for every product its margin and the largest discount that keeps the minimum margin.
 */
export default function CostsTab() {
  const [from, setFrom] = useState(yearStart);
  const [to, setTo] = useState(today);
  const { data, isFetching, isError, error, refetch } = useGetCostSummaryQuery({
    from,
    to: `${to}T23:59:59.999Z`,
  });
  const summary = data?.data;

  if (isError) {
    return (
      <div className="bg-white rounded-2xl border border-[#E8E8E4] p-8 text-center">
        <p className="text-sm text-[#344054]">
          {(error as { data?: { error?: { message?: string } } })?.data?.error?.message || 'Could not load the costs.'}
        </p>
        <button type="button" onClick={() => refetch()} className="mt-3 text-sm font-medium text-[#1668D6] cursor-pointer">
          Try again
        </button>
      </div>
    );
  }
  if (!summary) return <div className="h-64"><SpinLoader /></div>;
  const { totals } = summary;

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-wrap items-end gap-3">
        <label className="flex flex-col gap-1">
          <span className="text-xs text-[#6B6D75]">From</span>
          <input type="date" value={from} onChange={(e) => setFrom(e.target.value)} className="h-9 rounded-lg border border-[#E8E8E4] bg-white px-3 text-sm" />
        </label>
        <label className="flex flex-col gap-1">
          <span className="text-xs text-[#6B6D75]">To</span>
          <input type="date" value={to} onChange={(e) => setTo(e.target.value)} className="h-9 rounded-lg border border-[#E8E8E4] bg-white px-3 text-sm" />
        </label>
        {isFetching && <span className="text-xs text-[#6B6D75] pb-2">Updating…</span>}
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <Card label="Revenue (paid, net of VAT)" value={eur(totals.revenue)} />
        <Card label="Cost" value={eur(totals.cost)} />
        <Card label="Profit" value={eur(totals.profit)} tone={totals.profit >= 0 ? 'good' : 'bad'} />
        <Card label="Margin" value={pct(totals.marginPercent)} />
      </div>

      <div className="bg-white rounded-2xl border border-[#E8E8E4] overflow-x-auto">
        <div className="px-5 pt-4 pb-2 text-sm font-semibold text-[#16171A]">Sold in this period</div>
        <table className="w-full text-sm min-w-[640px]">
          <thead>
            <tr className="border-b border-[#E8E8E4] text-left">
              <th className={th}>Product</th>
              <th className={`${th} text-right`}>Units</th>
              <th className={`${th} text-right`}>Revenue</th>
              <th className={`${th} text-right`}>Cost</th>
              <th className={`${th} text-right`}>Profit</th>
              <th className={`${th} text-right`}>Margin</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#F0F0EE]">
            {summary.sales.length === 0 ? (
              <tr>
                <td colSpan={6} className="py-6 text-center text-[#6B6D75]">
                  Nothing paid in this period. Lines added from the price list and paid plans are counted.
                </td>
              </tr>
            ) : (
              summary.sales.map((r) => (
                <tr key={`${r.kind}-${r.name}`}>
                  <td className="py-3 px-4 text-[#16171A]">
                    {r.name} <span className="text-xs text-[#9A9CA3]">· {KIND_LABEL[r.kind] || r.kind}</span>
                  </td>
                  <td className="py-3 px-4 text-right tabular-nums">{r.units}</td>
                  <td className="py-3 px-4 text-right tabular-nums">{eur(r.revenue)}</td>
                  <td className="py-3 px-4 text-right tabular-nums">{eur(r.cost)}</td>
                  <td className={cn('py-3 px-4 text-right tabular-nums font-medium', r.profit >= 0 ? 'text-[#0F9F6E]' : 'text-[#D6493C]')}>{eur(r.profit)}</td>
                  <td className="py-3 px-4 text-right tabular-nums">{pct(r.marginPercent)}</td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      <div className="bg-white rounded-2xl border border-[#E8E8E4] overflow-x-auto">
        <div className="px-5 pt-4 pb-1 text-sm font-semibold text-[#16171A]">Cost and margin per product</div>
        <div className="px-5 pb-3 text-xs text-[#6B6D75]">
          Type the cost (net of VAT). “Max. discount” keeps at least the minimum margin of {summary.minMarginPercent}% (change it in
          Administration → Business policies → Costs).
        </div>
        <table className="w-full text-sm min-w-[760px]">
          <thead>
            <tr className="border-b border-[#E8E8E4] text-left">
              <th className={th}>Product</th>
              <th className={`${th} text-right`}>Sale price</th>
              <th className={`${th} text-right`}>Cost</th>
              <th className={`${th} text-right`}>Profit</th>
              <th className={`${th} text-right`}>Margin</th>
              <th className={`${th} text-right`}>Max. discount</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#F0F0EE]">
            {summary.products.map((p) => (
              <tr key={p.id} className={cn(!p.active && 'opacity-60')}>
                <td className="py-2.5 px-4 text-[#16171A]">
                  {p.name} <span className="text-xs text-[#9A9CA3]">· {KIND_LABEL[p.kind]}{p.active ? '' : ' · off'}</span>
                </td>
                <td className="py-2.5 px-4 text-right tabular-nums">{eur(p.price)}</td>
                <td className="py-2.5 px-4 text-right">
                  <CostCell key={`${p.id}-${p.cost}`} product={p} />
                </td>
                {/* Without a cost there is no real profit or margin yet. */}
                {p.cost > 0 ? (
                  <>
                    <td className={cn('py-2.5 px-4 text-right tabular-nums', p.profit >= 0 ? 'text-[#0F9F6E]' : 'text-[#D6493C]')}>{eur(p.profit)}</td>
                    <td className="py-2.5 px-4 text-right tabular-nums">{pct(p.marginPercent)}</td>
                  </>
                ) : (
                  <td colSpan={2} className="py-2.5 px-4 text-right text-xs text-[#9A9CA3]">Add the cost to see the margin</td>
                )}
                <td className="py-2.5 px-4 text-right tabular-nums font-medium">{p.cost > 0 ? `${p.maxDiscountPercent}%` : '—'}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

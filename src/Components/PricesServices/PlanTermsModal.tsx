import { useState } from 'react';
import { Minus } from 'lucide-react';
import ReusableModal from '@/Components/ui/CustomUi/ReuseableModal';
import { Button } from '@/Components/ui/button';
import tryCatchWrapper from '@/utils/tryCatchWrapper';
import { parseAmount } from '@/utils/parseAmount';
import { useGetStockItemsQuery, useUpdatePlanMutation } from '@/redux/features/pricesServices/pricesServicesApi';
import { MONTH_LABELS, monthsBetween, monthsFromLabel } from '@/utils/visitCalendar';
import type { IPlanItem } from '@/types';

// The client's own pages (22 December 2026) use these three periods.
const DEFAULT_PERIODS = [
  { period: 'Enero a junio', fromMonth: 1, toMonth: 6 },
  { period: 'Julio y agosto', fromMonth: 7, toMonth: 8 },
  { period: 'Septiembre a diciembre', fromMonth: 9, toMonth: 12 },
];
const input = 'h-9 rounded-lg border border-[#E8E8E4] bg-white px-3 text-sm text-[#1A1A1E] outline-none focus:border-[#1668D6]';
type CalendarRow = { period: string; visits: string; fromMonth: string; toMonth: string };
const label = 'text-xs font-semibold uppercase tracking-wider text-[#6B6D75]';

/**
 * Plan "Terms and costs": what the quote's "Condiciones del servicio" page shows for this plan
 * («tagline», visit calendar, the plan's own clauses such as the pH dosing pump of Infinity) and the
 * cost side used by Prices and services > Costs and the inventory.
 */
export default function PlanTermsModal({ plan, onClose }: { plan: IPlanItem; onClose: () => void }) {
  const [tagline, setTagline] = useState(plan.tagline ?? '');
  // Months of each row: the saved ones, else read from the label ("Enero a junio"), else empty.
  const [calendar, setCalendar] = useState<CalendarRow[]>(
    (plan.visitCalendar?.length ? plan.visitCalendar : DEFAULT_PERIODS.map((p) => ({ ...p, visits: 0 }))).map((r) => {
      const months = r.fromMonth && r.toMonth ? { fromMonth: r.fromMonth, toMonth: r.toMonth } : monthsFromLabel(r.period);
      return {
        period: r.period,
        visits: String(r.visits || ''),
        fromMonth: months ? String(months.fromMonth) : '',
        toMonth: months ? String(months.toMonth) : '',
      };
    })
  );
  const [clauses, setClauses] = useState(plan.extraClauses ?? []);
  const [costPrice, setCostPrice] = useState(plan.costPrice ? String(plan.costPrice) : '');
  const [equipment, setEquipment] = useState(
    (plan.equipment ?? []).map((e) => ({ stockItemId: e.stockItemId, quantity: String(e.quantity) }))
  );
  const { data: stockData } = useGetStockItemsQuery();
  const stock = stockData?.data ?? [];
  const [updatePlan, { isLoading }] = useUpdatePlanMutation();

  const rows = calendar.filter((r) => r.period.trim());
  const total = rows.reduce((n, r) => n + (parseInt(r.visits, 10) || 0), 0);
  const cleanClauses = clauses.filter((c) => c.title.trim() && c.text.trim());
  // The same item picked twice becomes one line with the quantities added (the server takes one line per item).
  const cleanEquipment = Object.values(
    equipment
      .filter((e) => e.stockItemId && Number(e.quantity) > 0)
      .reduce<Record<string, { stockItemId: string; quantity: string }>>((acc, e) => {
        const prev = acc[e.stockItemId];
        acc[e.stockItemId] = { stockItemId: e.stockItemId, quantity: String((prev ? Number(prev.quantity) : 0) + Number(e.quantity)) };
        return acc;
      }, {})
  );

  // Same rule as the server: rows with visits need their months (one row alone may be the whole year)
  // and no month may be in two rows.
  const calendarProblem = (() => {
    const withVisits = rows.filter((r) => (parseInt(r.visits, 10) || 0) > 0);
    const used = new Map<number, string>();
    for (const r of withVisits) {
      const name = `"${r.period.trim()}"`;
      if (!r.fromMonth && !r.toMonth) {
        if (withVisits.length === 1) continue;
        return `Visit calendar: choose the From and To months of ${name}.`;
      }
      if (!r.fromMonth || !r.toMonth) return `Visit calendar: choose both the From and the To month of ${name}.`;
      for (const m of monthsBetween(Number(r.fromMonth), Number(r.toMonth))) {
        const other = used.get(m);
        if (other) return `Visit calendar: ${MONTH_LABELS[m - 1]} is in both ${other} and ${name}. Do not put a month in two periods.`;
        used.set(m, name);
      }
    }
    return null;
  })();

  const costValue = costPrice.trim() ? parseAmount(costPrice) : 0;
  const costInvalid = !Number.isFinite(costValue) || costValue < 0;

  const handleSave = async () => {
    const res = await tryCatchWrapper(
      updatePlan,
      {
        params: { id: plan._id },
        body: {
          tagline: tagline.trim(),
          visitCalendar: total
            ? rows.map((r) => ({
                period: r.period.trim(),
                visits: parseInt(r.visits, 10) || 0,
                ...(r.fromMonth && r.toMonth ? { fromMonth: Number(r.fromMonth), toMonth: Number(r.toMonth) } : {}),
              }))
            : [],
          extraClauses: cleanClauses.map((c) => ({ title: c.title.trim(), text: c.text.trim() })),
          costPrice: costValue,
          equipment: cleanEquipment.map((e) => ({ stockItemId: e.stockItemId, quantity: Number(e.quantity) })),
          // Keep "visits per year" in line with the calendar.
          ...(total ? { visitsPerYear: total } : {}),
        },
      },
      { toastLoadingMessage: 'Saving plan...', toastSuccessMessage: 'Plan terms and costs saved' }
    );
    if (res?.success) onClose();
  };

  return (
    <ReusableModal
      open
      onOpenChange={(o) => !o && onClose()}
      title={`${plan.name}: terms and costs`}
      description="Shown on the terms page of every quote for this plan. Costs are never shown to customers."
      maxWidth="sm:max-w-[680px]"
      footer={
        <>
          <Button variant="outline" onClick={onClose} disabled={isLoading}>
            Cancel
          </Button>
          <Button onClick={handleSave} disabled={isLoading || costInvalid || !!calendarProblem}>
            Save
          </Button>
        </>
      }
    >
      <div className="flex flex-col gap-6 max-h-[65vh] overflow-y-auto pr-1">
        <label className="flex flex-col gap-1.5">
          <span className={label}>Tagline</span>
          <input value={tagline} onChange={(e) => setTagline(e.target.value)} maxLength={120} placeholder="e.g. Revisión inteligente" className={input} />
          <span className="text-xs text-[#9A9CA3]">
            Printed as “{plan.name} · «{tagline || '…'}»”. Empty: “PurePool {plan.name} · Resumen contractual”.
          </span>
        </label>

        <div className="flex flex-col gap-2">
          <span className={label}>Visit calendar (Plan de control y mantenimiento)</span>
          {calendar.map((row, i) => (
            <div key={i} className="flex flex-wrap items-center gap-2">
              <input
                value={row.period}
                onChange={(e) => setCalendar((c) => c.map((r, j) => (j === i ? { ...r, period: e.target.value } : r)))}
                placeholder="Period"
                className={`${input} flex-1`}
              />
              <select
                value={row.fromMonth}
                onChange={(e) => setCalendar((c) => c.map((r, j) => (j === i ? { ...r, fromMonth: e.target.value } : r)))}
                aria-label="From month"
                className={`${input} w-32`}
              >
                <option value="">From</option>
                {MONTH_LABELS.map((m, k) => (
                  <option key={m} value={String(k + 1)}>
                    {m}
                  </option>
                ))}
              </select>
              <select
                value={row.toMonth}
                onChange={(e) => setCalendar((c) => c.map((r, j) => (j === i ? { ...r, toMonth: e.target.value } : r)))}
                aria-label="To month"
                className={`${input} w-32`}
              >
                <option value="">To</option>
                {MONTH_LABELS.map((m, k) => (
                  <option key={m} value={String(k + 1)}>
                    {m}
                  </option>
                ))}
              </select>
              <input
                value={row.visits}
                onChange={(e) => setCalendar((c) => c.map((r, j) => (j === i ? { ...r, visits: e.target.value.replace(/\D/g, '') } : r)))}
                placeholder="Visits"
                className={`${input} w-24 text-center`}
              />
              <button type="button" onClick={() => setCalendar((c) => c.filter((_, j) => j !== i))} className="text-[#9A9CA3] hover:text-[#D6493C] cursor-pointer p-1" title="Remove">
                <Minus size={15} />
              </button>
            </div>
          ))}
          <div className="flex items-center justify-between">
            <button type="button" onClick={() => setCalendar((c) => [...c, { period: '', visits: '', fromMonth: '', toMonth: '' }])} className="text-xs font-medium text-[#1668D6] cursor-pointer">
              + Add period
            </button>
            <span className="text-sm text-[#16171A]">Total: {total} visits a year</span>
          </div>
          {calendarProblem && <div className="text-xs text-[#B54708] bg-[#FFF4E5] rounded-lg px-3 py-2">{calendarProblem}</div>}
          <span className="text-xs text-[#9A9CA3]">
            Each period needs its months; a period may run over the new year (November to February). One period alone with no months counts as the whole year.
          </span>
        </div>

        <div className="flex flex-col gap-2">
          <span className={label}>Clauses for this plan only</span>
          {clauses.map((c, i) => (
            <div key={i} className="flex flex-col gap-1.5 rounded-lg border border-[#E8E8E4] p-3">
              <div className="flex items-center gap-2">
                <input
                  value={c.title}
                  onChange={(e) => setClauses((cl) => cl.map((x, j) => (j === i ? { ...x, title: e.target.value } : x)))}
                  placeholder="Cláusula específica · Bomba reguladora de pH"
                  className={`${input} flex-1`}
                />
                <button type="button" onClick={() => setClauses((cl) => cl.filter((_, j) => j !== i))} className="text-[#9A9CA3] hover:text-[#D6493C] cursor-pointer p-1" title="Remove">
                  <Minus size={15} />
                </button>
              </div>
              <textarea
                value={c.text}
                onChange={(e) => setClauses((cl) => cl.map((x, j) => (j === i ? { ...x, text: e.target.value } : x)))}
                rows={3}
                placeholder="Clause text (Spanish). A blank line starts a new paragraph."
                className="rounded-lg border border-[#E8E8E4] bg-white px-3 py-2 text-sm resize-y"
              />
            </div>
          ))}
          <button type="button" onClick={() => setClauses((cl) => [...cl, { title: '', text: '' }])} className="self-start text-xs font-medium text-[#1668D6] cursor-pointer">
            + Add a clause
          </button>
          <span className="text-xs text-[#9A9CA3]">Printed after clause 4, as on the client’s Infinity page.</span>
        </div>

        <div className="flex flex-col gap-2 rounded-xl bg-[#F9F9F8] border border-[#E8E8E4] p-4">
          <span className={label}>Costs (office only)</span>
          <label className="flex items-center gap-3">
            <span className="text-sm text-[#3A3B40] w-56">Own cost per sale (net of VAT)</span>
            <div className="relative flex items-center">
              <span className="absolute left-3 text-sm text-[#6B6D75]">€</span>
              <input value={costPrice} onChange={(e) => setCostPrice(e.target.value.replace(/[^0-9.,]/g, ''))} placeholder="0" className={`${input} pl-7 w-32`} />
              {costInvalid && <span className="text-xs text-[#D6493C]">Not a valid amount</span>}
            </div>
          </label>
          <span className="text-sm text-[#3A3B40] mt-2">Equipment taken from stock when this plan is paid</span>
          {equipment.map((e, i) => (
            <div key={i} className="flex items-center gap-2">
              <select
                value={e.stockItemId}
                onChange={(ev) => setEquipment((eq) => eq.map((x, j) => (j === i ? { ...x, stockItemId: ev.target.value } : x)))}
                className={`${input} flex-1`}
              >
                <option value="">Choose an item</option>
                {stock.map((s) => (
                  <option key={s._id} value={s._id}>
                    {s.name}
                  </option>
                ))}
              </select>
              <input
                value={e.quantity}
                onChange={(ev) => setEquipment((eq) => eq.map((x, j) => (j === i ? { ...x, quantity: ev.target.value.replace(/[^0-9.]/g, '') } : x)))}
                className={`${input} w-20 text-center`}
              />
              <button type="button" onClick={() => setEquipment((eq) => eq.filter((_, j) => j !== i))} className="text-[#9A9CA3] hover:text-[#D6493C] cursor-pointer p-1" title="Remove">
                <Minus size={15} />
              </button>
            </div>
          ))}
          {stock.length === 0 ? (
            <span className="text-xs text-[#9A9CA3]">Add the items first in the Inventory tab (e.g. Ozone generator, pH dosing pump).</span>
          ) : (
            <button type="button" onClick={() => setEquipment((eq) => [...eq, { stockItemId: '', quantity: '1' }])} className="self-start text-xs font-medium text-[#1668D6] cursor-pointer">
              + Add equipment
            </button>
          )}
        </div>
      </div>
    </ReusableModal>
  );
}

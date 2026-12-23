import { useEffect, useRef, useState } from 'react';
import { useForm } from 'react-hook-form';
import { IQuote, IPlanItem, QUOTE_KIND_LABEL, TPaymentPlan } from '@/types';
import { PhotosSection } from './PhotosSection';
import {
  FormDatePicker,
  FormTimePicker,
  FormSelect,
  FormTextarea,
  ReuseableForm,
} from '@/Components/ui/CustomUi/ReuseForm/Form';
import { Input } from '@/Components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/Components/ui/select';
import QuoteSuccessModal from './QuoteSuccessModal';
import { toast } from 'sonner';
import { Minus } from 'lucide-react';
import { usePriceQuoteMutation } from '@/redux/features/quotes/quotesApi';
import { useGetSettingsQuery } from '@/redux/features/administration/administrationApi';
import { useGetCatalogItemsQuery, useGetPlansQuery } from '@/redux/features/pricesServices/pricesServicesApi';
import tryCatchWrapper from '@/utils/tryCatchWrapper';
import { parseAmount } from '@/utils/parseAmount';
import { toDateOnly } from '@/utils/dateOnly';
import { euro, instalmentsOptionLabel, previewInstalments } from '@/utils/instalments';

// Quote urgency is its own value set (Q-24); unknown codes fall back to the raw value.
const QUOTE_URGENCY_LABEL: Record<string, string> = {
  CAN_WAIT: 'Can wait',
  DO_SOON: 'Do soon',
  DOING_NOW: 'Doing now',
};

interface LineDraft {
  description: string;
  qtyStr: string;
  priceStr: string;
  /** Line discount in percent ("" = none), printed in the PDF "Descuento" column. */
  discountStr: string;
  /** Set when the line comes from the price list (Prices and services > Costs uses it). */
  catalogItemId?: string;
}

const EMPTY_LINE: LineDraft = { description: '', qtyStr: '1', priceStr: '', discountStr: '' };
const PRICE_LIST_KINDS = ['SERVICE', 'PART', 'CHEMICAL'];

interface QuotePricingViewProps {
  quote: IQuote;
  onBack: () => void;
}

// The plan's price for the way it is paid: the instalment price when split (if the plan has one).
const planPrice = (plan: IPlanItem, paymentPlan: TPaymentPlan) =>
  paymentPlan === 'INSTALMENTS' && (plan.instalmentPrice ?? 0) > 0 ? (plan.instalmentPrice as number) : plan.annualPrice;
// The plan line says how it is paid: "Plan · pago único" or "Plan · pago fraccionado".
const planLineDescription = (plan: IPlanItem, paymentPlan: TPaymentPlan = 'SINGLE') =>
  `${plan.name} · ${paymentPlan === 'INSTALMENTS' ? 'pago fraccionado' : 'pago único'}`;
const isPlanLine = (plan: IPlanItem, description: string) =>
  description === planLineDescription(plan, 'SINGLE') || description === planLineDescription(plan, 'INSTALMENTS');

const customerName = (q: IQuote) => (q.customerId && typeof q.customerId === 'object' ? q.customerId.name : '—');
const poolName = (q: IQuote) => (q.poolId && typeof q.poolId === 'object' ? q.poolId.name : '—');
const reporterName = (q: IQuote) => (q.createdBy && typeof q.createdBy === 'object' ? q.createdBy.name : '—');
const byTechnician = (q: IQuote) => q.createdBy && typeof q.createdBy === 'object' && q.createdBy.role === 'TECHNICIAN';

export function QuotePricingView({ quote, onBack }: QuotePricingViewProps) {
  const [priceQuote, { isLoading }] = usePriceQuoteMutation();
  const { data: plansData } = useGetPlansQuery(undefined, { skip: quote.kind !== 'INSTALLATION' });
  const plans = (plansData?.data ?? []).filter((p) => p.active);
  // "Add from the price list": services, parts and chemicals with a price.
  const { data: catalogData } = useGetCatalogItemsQuery({});
  const priceList = (catalogData?.data ?? []).filter(
    (c) => c.active && PRICE_LIST_KINDS.includes(c.kind) && (c.unitPrice ?? 0) > 0
  );
  const [title, setTitle] = useState(quote.title ?? '');
  // Paid at once or in instalments (a plan quote only); the split follows Administration > Business policies.
  const isPlanQuote = quote.kind === 'INSTALLATION';
  const [paymentPlan, setPaymentPlan] = useState<TPaymentPlan>(isPlanQuote && quote.paymentPlan === 'INSTALMENTS' ? 'INSTALMENTS' : 'SINGLE');
  const { data: settingsData } = useGetSettingsQuery(undefined, { skip: !isPlanQuote });
  const instalmentPolicy = settingsData?.meta?.effectivePolicies?.instalmentPolicy;

  const [lines, setLines] = useState<LineDraft[]>(() =>
    quote.items.length > 0
      ? quote.items.map((l) => ({
          description: l.description,
          qtyStr: String(l.quantity),
          priceStr: l.unitPrice.toFixed(2),
          discountStr: l.discountPercent ? String(l.discountPercent) : '',
          catalogItemId: l.catalogItemId,
        }))
      : [{ ...EMPTY_LINE }]
  );

  const form = useForm<{
    message: string;
    validForDays: string;
    startDate?: Date;
    startTime?: Date;
    planId?: string;
  }>({
    defaultValues: {
      message:
        quote.message ||
        (quote.customerNote
          ? `${quote.customerNote}\n\nWe can carry out the work at a time that suits you.`
          : 'We can carry out the work at a time that suits you.'),
      validForDays: '14',
      startDate: quote.proposedStartAt ? new Date(quote.proposedStartAt) : undefined,
      startTime: undefined,
      planId: quote.planId && typeof quote.planId === 'object' ? quote.planId._id : (quote.planId as string | undefined),
    },
  });

  const { control, watch } = form;
  const message = watch('message');
  const planId = watch('planId');

  // Choosing a plan puts its price on the quote (once), as "Plan · pago único" (or "pago fraccionado"). The plan the
  // quote already had does not add a line again; switching plans replaces the previous plan's line.
  const initialPlanId = useRef(planId);
  useEffect(() => {
    if (planId === initialPlanId.current) return;
    const plan = plans.find((p) => p._id === planId);
    if (planId && !plan) return; // plans still loading: try again when they arrive
    const previous = plans.find((p) => p._id === initialPlanId.current);
    initialPlanId.current = planId;
    setLines((prev) => {
      const kept = previous ? prev.filter((l) => !isPlanLine(previous, l.description)) : prev;
      const base = kept.length ? kept : [{ ...EMPTY_LINE }];
      if (!plan) return base;
      const description = planLineDescription(plan, paymentPlan);
      if (base.some((l) => isPlanLine(plan, l.description))) return base;
      const line = { ...EMPTY_LINE, description, priceStr: planPrice(plan, paymentPlan).toFixed(2) };
      return base.length === 1 && !base[0].description.trim() && !base[0].priceStr ? [line] : [line, ...base];
    });
    if (plan && (!title.trim() || (previous && title.trim() === previous.name))) setTitle(plan.name);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [planId, plansData]);

  // Switching how it is paid swaps the plan line between the plan's yearly and instalment price, but
  // only while the line still has the plan's list price (a price the office typed is left alone).
  const changePaymentPlan = (next: TPaymentPlan) => {
    const plan = plans.find((p) => p._id === planId);
    const from = plan ? planPrice(plan, paymentPlan) : 0;
    const to = plan ? planPrice(plan, next) : 0;
    setPaymentPlan(next);
    if (!plan) return;
    const swapPrice = from > 0 && to > 0 && from !== to;
    setLines((prev) =>
      prev.map((l) =>
        isPlanLine(plan, l.description)
          ? {
              ...l,
              description: planLineDescription(plan, next),
              priceStr:
                swapPrice && Math.abs(parseAmount(l.priceStr) - from) < 0.005 ? to.toFixed(2) : l.priceStr,
            }
          : l
      )
    );
  };
  const startDate = watch('startDate');
  const startTime = watch('startTime');

  const [showSuccessModal, setShowSuccessModal] = useState(false);
  const [msgError, setMsgError] = useState(false);

  const parsedLines = lines.map((l) => {
    // Amounts may be typed the Spanish way ("4.400,00", "4400,00"): parseAmount reads both.
    // Quantities may be fractional (a technician's "Labour (1.5 hours)" line is qty 1.5).
    const qtyParsed = parseAmount(l.qtyStr);
    const qtyNum = qtyParsed > 0 ? Math.round(qtyParsed * 100) / 100 : 1;
    const priceParsed = parseAmount(l.priceStr);
    const priceNum = Number.isFinite(priceParsed) ? priceParsed : 0;
    const discountParsed = parseAmount(l.discountStr);
    const discountNum = Math.min(100, Math.max(0, Number.isFinite(discountParsed) ? discountParsed : 0));
    // Same rounding as the backend: the base after the discount is rounded first.
    const gross = Math.round(qtyNum * priceNum * 100) / 100;
    const rowTotal = discountNum ? Math.round(((gross * (100 - discountNum)) / 100) * 100) / 100 : gross;
    return { ...l, qtyNum, priceNum, discountNum, rowTotal };
  });

  // Why "Send to customer" is off, said on screen (client, 23 Dec 2026: "it won't let me send").
  const lineProblem = (l: (typeof parsedLines)[number]) =>
    !l.description.trim()
      ? 'write a description'
      : !l.qtyStr.trim() || !(Math.round(parseAmount(l.qtyStr) * 100) / 100 > 0)
        ? 'enter a quantity (at least 0.01)'
        : l.priceStr.trim() && !Number.isFinite(parseAmount(l.priceStr))
          ? `"${l.priceStr}" is not a price`
          : l.priceNum <= 0
            ? 'enter a price above 0'
            : l.discountStr.trim() && !Number.isFinite(parseAmount(l.discountStr))
              ? `"${l.discountStr}" is not a discount`
              : null;
  const firstProblem = parsedLines.map((l, i) => ({ i, p: lineProblem(l) })).find((x) => x.p);
  const sendBlockedReason = firstProblem
    ? `Line ${firstProblem.i + 1}: ${firstProblem.p}.`
    : null;
  const anyUnpriced = !!firstProblem;
  const subtotal = parsedLines.reduce((s, l) => s + l.rowTotal, 0);
  const vat = subtotal * 0.21;
  const total = subtotal + vat;
  const selectedPlan = plans.find((p) => p._id === planId);
  const instalmentRows =
    paymentPlan === 'INSTALMENTS' && instalmentPolicy && total > 0 ? previewInstalments(Math.round(total * 100) / 100, instalmentPolicy) : [];

  const updateLine = (i: number, field: keyof LineDraft, value: string) => {
    setLines((prev) => prev.map((l, idx) => (idx === i ? { ...l, [field]: value } : l)));
  };

  const handleAddLine = () => setLines((prev) => [...prev, { ...EMPTY_LINE }]);

  const handleAddFromPriceList = (id: string) => {
    const item = priceList.find((c) => c._id === id);
    if (!item) return;
    const line: LineDraft = {
      ...EMPTY_LINE,
      description: item.name,
      qtyStr: String(item.defaultQuantity && item.kind !== 'CHEMICAL' ? item.defaultQuantity : 1),
      priceStr: (item.unitPrice ?? 0).toFixed(2),
      catalogItemId: item._id,
    };
    setLines((prev) =>
      prev.length === 1 && !prev[0].description.trim() && !prev[0].priceStr ? [line] : [...prev, line]
    );
  };

  const handleDeleteLine = (index: number) => {
    setLines((prev) => (prev.length <= 1 ? [{ ...EMPTY_LINE }] : prev.filter((_, idx) => idx !== index)));
  };

  const buildItems = () =>
    parsedLines.map((l) => ({
      description: l.description,
      quantity: l.qtyNum,
      unitPrice: l.priceNum,
      ...(l.discountNum ? { discountPercent: l.discountNum } : {}),
      ...(l.catalogItemId ? { catalogItemId: l.catalogItemId } : {}),
    }));

  const handleSaveForLater = async () => {
    if (anyUnpriced) {
      toast.error(`To save this quote: ${sendBlockedReason}`);
      return;
    }
    const res = await tryCatchWrapper(
      priceQuote,
      {
        params: { id: quote._id },
        body: {
          items: buildItems(),
          validForDays: Number(form.getValues('validForDays')) || 14,
          proposedStartAt: startDate ? toDateOnly(startDate) : undefined,
          preferredStartTime: startTime
            ? `${String(startTime.getHours()).padStart(2, '0')}:${String(startTime.getMinutes()).padStart(2, '0')}`
            : undefined,
          message,
          planId: form.getValues('planId') || undefined,
          ...(isPlanQuote ? { paymentPlan } : {}),
          title: title.trim() || undefined,
          send: false,
        },
      },
      { toastSuccessMessage: 'Quote saved for later' }
    );
    if (res?.success) onBack();
  };

  const handleSendToCustomer = async () => {
    if (!message.trim()) {
      setMsgError(true);
      return;
    }
    if (anyUnpriced) {
      toast.error(`To send this quote: ${sendBlockedReason}`);
      return;
    }
    setMsgError(false);
    // The request goes out as soon as the button is pressed; the confirmation modal shows only after it succeeds.
    const res = await tryCatchWrapper(
      priceQuote,
      {
        params: { id: quote._id },
        body: {
          items: buildItems(),
          validForDays: Number(form.getValues('validForDays')) || 14,
          proposedStartAt: startDate ? toDateOnly(startDate) : undefined,
          preferredStartTime: startTime
            ? `${String(startTime.getHours()).padStart(2, '0')}:${String(startTime.getMinutes()).padStart(2, '0')}`
            : undefined,
          message,
          planId: form.getValues('planId') || undefined,
          ...(isPlanQuote ? { paymentPlan } : {}),
          title: title.trim() || undefined,
          send: true,
        },
      },
      { toastLoadingMessage: 'Sending quote...', toastSuccessMessage: 'Quote sent to customer' }
    );
    if (res?.success) setShowSuccessModal(true);
  };

  return (
    <div className="flex flex-col gap-6">
      <div className="flex items-center gap-2.5 text-sm">
        <button onClick={onBack} className="text-[#1668D6] font-medium hover:underline cursor-pointer">
          ← Quotes
        </button>
        <span className="text-[#D6D6D0]">/</span>
        <span className="text-[#9A9CA3]">{quote.title || QUOTE_KIND_LABEL[quote.kind]}</span>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-[1fr_560px] gap-6 items-start">
        <div className="bg-white rounded-2xl border border-[#E8E8E4] overflow-hidden shadow-sm">
          <div className="px-6 py-5 border-b border-[#E8E8E4]">
            <h2 className="text-lg font-semibold text-[#16171A]">{quote.title || QUOTE_KIND_LABEL[quote.kind]}</h2>
            <div className="text-sm text-[#9A9CA3] mt-1">
              {customerName(quote)} · {poolName(quote)}
            </div>
            <div className="text-sm text-[#9A9CA3] mt-0.5">
              {byTechnician(quote) ? 'Reported by' : 'Created by'} {reporterName(quote)}, {quote.waitingDays} day
              {quote.waitingDays === 1 ? '' : 's'} ago
            </div>
          </div>

          <div className="px-6 py-5 space-y-6">
            <label className="flex flex-col gap-1.5">
              <span className="font-medium text-[#9A9CA3] text-xs uppercase tracking-wider">QUOTE TITLE</span>
              <Input
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                maxLength={200}
                placeholder="e.g. Balance plan with installation"
                className="h-10 bg-[#F4F4F2] border border-[#E8E8E4] rounded-lg text-sm shadow-none focus-visible:ring-0 focus-visible:border-[#1668D6]"
              />
            </label>
            {byTechnician(quote) && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
              <div>
                <div className="font-medium mb-1 text-[#9A9CA3] text-xs uppercase tracking-wider">PART NEEDED</div>
                <div className="text-[#16171A] font-medium">{quote.replacementPart || quote.affectedEquipment || '—'}</div>
              </div>
              <div>
                <div className="font-medium mb-1 text-[#9A9CA3] text-xs uppercase tracking-wider">QUANTITY</div>
                <div className="text-[#16171A] font-medium">{quote.partQuantity ?? '—'}</div>
              </div>
              <div>
                <div className="font-medium mb-1 text-[#9A9CA3] text-xs uppercase tracking-wider">LABOUR HOURS</div>
                <div className="text-[#16171A] font-medium">{quote.labourHours ?? '—'}</div>
              </div>
              <div>
                <div className="font-medium mb-1 text-[#9A9CA3] text-xs uppercase tracking-wider">HOW URGENT</div>
                <div className="text-[#16171A] font-medium">{quote.urgency ? (QUOTE_URGENCY_LABEL[quote.urgency] ?? quote.urgency) : '—'}</div>
              </div>
            </div>
            )}

            <PhotosSection photos={quote.photos} />

            {quote.officeNote && (
              <div>
                <div className="font-medium mb-1.5 text-[#9A9CA3] text-xs uppercase tracking-wider">NOTE TO THE OFFICE</div>
                <div className="text-sm p-3.5 rounded-xl bg-[#F4F4F2] text-[#3A3B40] leading-relaxed">"{quote.officeNote}"</div>
              </div>
            )}

            {quote.customerNote && (
              <div>
                <div className="font-medium mb-1.5 text-[#9A9CA3] text-xs uppercase tracking-wider">
                  WHAT THE TECHNICIAN TOLD THE CUSTOMER
                </div>
                <div className="text-sm p-3.5 rounded-xl bg-[#F4F4F2] text-[#3A3B40] leading-relaxed">"{quote.customerNote}"</div>
              </div>
            )}
          </div>
        </div>

        <div className="bg-white rounded-2xl border border-[#E8E8E4] overflow-hidden shadow-sm">
          <div className="px-6 py-5 border-b border-[#E8E8E4]">
            <h2 className="text-lg font-semibold text-[#16171A]">What are we charging?</h2>
          </div>

          <ReuseableForm form={form} onSubmit={handleSendToCustomer} id="quote-pricing-form" className="px-4 sm:px-6 py-5 space-y-5">
            {quote.kind === 'INSTALLATION' && (
              <FormSelect
                control={control}
                name="planId"
                label={<span className="text-xs font-medium text-[#6B6D75]">Maintenance plan</span>}
                placeholder="Select a plan"
                triggerClassName="w-full h-10 bg-[#F4F4F2] border border-[#E8E8E4] rounded-lg text-sm text-[#16171A] shadow-none"
              >
                {plans.map((p) => (
                  <SelectItem key={p._id} value={p._id}>
                    {p.name} — €{p.annualPrice.toLocaleString()}/year
                    {(p.instalmentPrice ?? 0) > 0 ? ` · instalments €${(p.instalmentPrice as number).toLocaleString()}` : ''}
                  </SelectItem>
                ))}
              </FormSelect>
            )}

            {isPlanQuote && (
              <div className="flex flex-col gap-1.5">
                <span className="text-xs font-medium text-[#6B6D75]">Payment</span>
                <Select value={paymentPlan} onValueChange={(v) => changePaymentPlan(v as TPaymentPlan)}>
                  <SelectTrigger className="w-full h-10 bg-[#F4F4F2] border border-[#E8E8E4] rounded-lg text-sm text-[#16171A] shadow-none">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="SINGLE">Single payment</SelectItem>
                    <SelectItem value="INSTALMENTS">{instalmentsOptionLabel(instalmentPolicy)}</SelectItem>
                  </SelectContent>
                </Select>
                {paymentPlan === 'INSTALMENTS' && selectedPlan && !((selectedPlan.instalmentPrice ?? 0) > 0) && (
                  <span className="text-xs text-[#B54708]">
                    {selectedPlan.name} has no instalment price yet, so its yearly price is used. Set one in Prices and services.
                  </span>
                )}
              </div>
            )}

            <div className="overflow-x-auto">
              <table className="w-full border-collapse min-w-[500px]">
                <thead>
                  <tr className="border-b border-[#E8E8E4]">
                    <th className="text-left text-xs font-medium pb-2 text-[#9A9CA3]">Description</th>
                    <th className="text-center text-xs font-medium pb-2 pl-2 text-[#9A9CA3] w-[54px]">Qty</th>
                    <th className="text-left text-xs font-medium pb-2 pl-2 text-[#9A9CA3] w-[122px]">Price</th>
                    <th className="text-center text-xs font-medium pb-2 pl-1 text-[#9A9CA3] w-[58px]">Disc. %</th>
                    <th className="text-right text-xs font-medium pb-2 text-[#9A9CA3] w-[85px]">Total</th>
                  </tr>
                </thead>
                <tbody>
                  {parsedLines.map((line, i) => (
                    <tr key={i} className="border-b border-[#E8E8E4]/70 group">
                      <td className="py-2.5 pr-2">
                        <Input
                          type="text"
                          value={line.description}
                          onChange={(e) => updateLine(i, 'description', e.target.value)}
                          placeholder="Item description"
                          className="w-full px-2.5 h-8 text-sm rounded-lg bg-[#F4F4F2] border border-[#E8E8E4] text-[#16171A] outline-none focus-visible:ring-0 focus-visible:border-[#1668D6] shadow-none transition-colors"
                        />
                      </td>
                      <td className="py-2.5 px-1 w-[54px]">
                        <Input
                          type="text"
                          value={line.qtyStr}
                          onChange={(e) => updateLine(i, 'qtyStr', e.target.value.replace(/[^0-9.,]/g, ''))}
                          className="w-full px-1 h-8 text-sm rounded-lg bg-[#F4F4F2] border border-[#E8E8E4] text-[#16171A] text-center tabular-nums outline-none focus-visible:ring-0 focus-visible:border-[#1668D6] shadow-none transition-colors"
                        />
                      </td>
                      <td className="py-2.5 px-1 w-[122px]">
                        <div className="flex items-center h-8 rounded-lg bg-[#F4F4F2] border border-[#E8E8E4] overflow-hidden focus-within:border-[#1668D6] transition-colors">
                          <span className="pl-2.5 pr-1 text-sm text-[#9A9CA3] select-none">€</span>
                          <Input
                            type="text"
                            value={line.priceStr}
                            placeholder="0.00"
                            onChange={(e) => updateLine(i, 'priceStr', e.target.value.replace(/[^0-9.,]/g, ''))}
                            onBlur={(e) => {
                              const n = parseAmount(e.target.value);
                              if (Number.isFinite(n)) updateLine(i, 'priceStr', n.toFixed(2));
                            }}
                            className="w-full h-full border-none pl-0 pr-2 text-sm text-right text-[#16171A] tabular-nums outline-none bg-transparent shadow-none focus-visible:ring-0"
                          />
                        </div>
                      </td>
                      <td className="py-2.5 px-1 w-[58px]">
                        <Input
                          type="text"
                          value={line.discountStr}
                          placeholder="0"
                          title="Discount in percent"
                          onChange={(e) => updateLine(i, 'discountStr', e.target.value.replace(/[^0-9.,]/g, ''))}
                          className="w-full px-1 h-8 text-sm rounded-lg bg-[#F4F4F2] border border-[#E8E8E4] text-[#16171A] text-center tabular-nums outline-none focus-visible:ring-0 focus-visible:border-[#1668D6] shadow-none transition-colors"
                        />
                      </td>
                      <td className="py-2.5 text-right text-sm font-medium tabular-nums pl-1 w-[85px] text-[#16171A]">
                        €{line.rowTotal.toFixed(2)}
                      </td>
                      <td className="py-2.5 pl-2 w-8 text-right">
                        {lines.length > 1 && (
                          <div className="flex items-center justify-end">
                            <button
                              type="button"
                              onClick={() => handleDeleteLine(i)}
                              className="text-[#9A9CA3] hover:text-[#D6493C] p-1 rounded-sm cursor-pointer transition-colors"
                              title="Delete line"
                            >
                              <Minus size={15} />
                            </button>
                          </div>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="flex flex-wrap items-center gap-4">
              <button type="button" onClick={handleAddLine} className="text-xs font-medium text-[#1668D6] hover:underline cursor-pointer">
                + Add line item
              </button>
              {priceList.length > 0 && (
                <select
                  value=""
                  onChange={(e) => handleAddFromPriceList(e.target.value)}
                  className="h-8 max-w-[240px] rounded-lg border border-[#E8E8E4] bg-white px-2 text-xs text-[#1668D6] font-medium cursor-pointer"
                >
                  <option value="">+ Add from the price list…</option>
                  {priceList.map((c) => (
                    <option key={c._id} value={c._id}>
                      {c.name} — €{(c.unitPrice ?? 0).toFixed(2)}
                    </option>
                  ))}
                </select>
              )}
            </div>

            <div className="space-y-1.5 pt-3 border-t border-[#E8E8E4]">
              <div className="flex justify-between text-sm">
                <span className="text-[#6B6D75]">Subtotal</span>
                <span className="tabular-nums text-[#16171A]">€{subtotal.toFixed(2)}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-[#6B6D75]">VAT 21%</span>
                <span className="tabular-nums text-[#16171A]">€{vat.toFixed(2)}</span>
              </div>
              <div className="flex justify-between text-base font-semibold pt-2 border-t border-[#E8E8E4]">
                <span className="text-[#16171A]">Total</span>
                <span className="tabular-nums text-[#16171A]">€{total.toFixed(2)}</span>
              </div>
              {paymentPlan === 'INSTALMENTS' && (
                <div className="mt-2 rounded-lg bg-[#EEF4FD] border border-[#D0E3F9] px-3 py-2.5 text-xs text-[#1A1A1E]" translate="no">
                  {instalmentRows.length ? (
                    <>
                      <div className="font-semibold text-[#1668D6]">Payment in instalments</div>
                      <div className="mt-1">
                        1st payment {instalmentRows[0].percent} % = <span className="font-semibold tabular-nums">{euro(instalmentRows[0].amount)}</span>, then{' '}
                        {instalmentRows.length - 1} monthly payments of{' '}
                        <span className="font-semibold tabular-nums">{euro(instalmentRows[1].amount)}</span>
                        {instalmentRows[instalmentRows.length - 1].amount !== instalmentRows[1].amount && (
                          <> (the last one {euro(instalmentRows[instalmentRows.length - 1].amount)})</>
                        )}
                        . VAT included.
                      </div>
                    </>
                  ) : (
                    <span className="text-[#6B6D75]">
                      {instalmentPolicy ? 'The payments show once the quote has a price.' : 'Loading the instalment rules...'}
                    </span>
                  )}
                </div>
              )}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
              <FormSelect
                control={control}
                name="validForDays"
                label={<span className="text-xs font-medium text-[#6B6D75]">Quote valid for</span>}
                placeholder="Select duration"
                triggerClassName="w-full px-3 h-10 text-sm rounded-lg bg-[#F4F4F2] border border-[#E8E8E4] text-[#16171A] outline-none cursor-pointer focus-visible:ring-0 focus-visible:border-[#1668D6] shadow-none py-2!"
              >
                <SelectItem value="7">7 days</SelectItem>
                <SelectItem value="14">14 days</SelectItem>
                <SelectItem value="30">30 days</SelectItem>
                <SelectItem value="60">60 days</SelectItem>
              </FormSelect>

              <FormDatePicker
                control={control}
                name="startDate"
                label={<span className="text-xs font-medium text-[#6B6D75]">Can start on</span>}
                placeholder="Pick a date"
                formatString="dd/MM/yyyy"
                triggerClassName="w-full h-10 bg-[#F4F4F2] border border-[#E8E8E4] rounded-lg text-sm text-[#16171A] justify-start shadow-none font-normal px-3"
              />
            </div>

            <div>
              <FormTimePicker
                control={control}
                name="startTime"
                label={<span className="text-xs font-medium text-[#6B6D75]">Preferred start time (optional)</span>}
                placeholder="Select a time"
                timeFormat="24-hour"
                formatString="HH:mm"
                triggerClassName="w-full h-10 bg-[#F4F4F2] border border-[#E8E8E4] rounded-lg text-sm text-[#16171A] justify-start shadow-none font-normal px-3"
              />
            </div>

            <div>
              <FormTextarea
                control={control}
                name="message"
                label={<span className="text-xs font-medium text-[#6B6D75]">Message to the customer</span>}
                rows={4}
                placeholder="Write a short message for the customer explaining the work and why it's needed..."
                inputClassName={`w-full p-3 text-sm rounded-xl bg-[#F4F4F2] border ${msgError ? 'border-[#D6493C]' : 'border-[#E8E8E4]'} text-[#16171A] outline-none min-h-[100px] resize-y focus-visible:ring-0 focus-visible:border-[#1668D6] shadow-none transition-colors leading-relaxed`}
              />
              {msgError ? (
                <div className="text-xs mt-1 text-[#D6493C]">Please write a short message for the customer.</div>
              ) : (
                <div className="text-xs mt-1.5 text-[#9A9CA3]">This is what the customer sees with the price.</div>
              )}
            </div>

            {sendBlockedReason && (
              <div className="text-xs text-[#B54708] bg-[#FFF4E5] rounded-lg px-3 py-2">
                To send this quote: {sendBlockedReason}
              </div>
            )}
            <div className="flex gap-3 pt-2">
              <button
                type="button"
                onClick={handleSaveForLater}
                disabled={isLoading}
                className="flex-1 h-10 text-sm font-medium rounded-lg bg-[#F4F4F2] text-[#3A3B40] border border-[#E8E8E4] hover:bg-[#EAEAE8] transition-colors cursor-pointer"
              >
                Save for later
              </button>
              <button
                type="submit"
                disabled={anyUnpriced || isLoading}
                className={`flex-1 h-10 text-sm font-medium rounded-lg text-white transition-colors ${
                  anyUnpriced ? 'bg-[#1668D6]/50 cursor-not-allowed' : 'bg-[#1668D6] hover:bg-[#1357b3] cursor-pointer'
                }`}
              >
                Send to customer
              </button>
            </div>
          </ReuseableForm>
        </div>
      </div>

      <QuoteSuccessModal open={showSuccessModal} customerName={customerName(quote)} onBackToQuotes={onBack} />
    </div>
  );
}

export default QuotePricingView;

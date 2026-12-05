import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { IQuote } from '@/types';
import { PhotosSection } from './PhotosSection';
import {
  FormDatePicker,
  FormTimePicker,
  FormSelect,
  FormTextarea,
  ReuseableForm,
} from '@/Components/ui/CustomUi/ReuseForm/Form';
import { Input } from '@/Components/ui/input';
import { SelectItem } from '@/Components/ui/select';
import QuoteSuccessModal from './QuoteSuccessModal';
import { toast } from 'sonner';
import { Minus } from 'lucide-react';
import { usePriceQuoteMutation } from '@/redux/features/quotes/quotesApi';
import { useGetPlansQuery } from '@/redux/features/pricesServices/pricesServicesApi';
import tryCatchWrapper from '@/utils/tryCatchWrapper';
import { toDateOnly } from '@/utils/dateOnly';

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
}

interface QuotePricingViewProps {
  quote: IQuote;
  onBack: () => void;
}

const customerName = (q: IQuote) => (q.customerId && typeof q.customerId === 'object' ? q.customerId.name : '—');
const poolName = (q: IQuote) => (q.poolId && typeof q.poolId === 'object' ? q.poolId.name : '—');
const reporterName = (q: IQuote) => (q.createdBy && typeof q.createdBy === 'object' ? q.createdBy.name : '—');

export function QuotePricingView({ quote, onBack }: QuotePricingViewProps) {
  const [priceQuote, { isLoading }] = usePriceQuoteMutation();
  const { data: plansData } = useGetPlansQuery(undefined, { skip: quote.kind !== 'INSTALLATION' });
  const plans = (plansData?.data ?? []).filter((p) => p.active);

  const [lines, setLines] = useState<LineDraft[]>(() =>
    quote.items.length > 0
      ? quote.items.map((l) => ({ description: l.description, qtyStr: String(l.quantity), priceStr: l.unitPrice.toFixed(2) }))
      : [{ description: '', qtyStr: '1', priceStr: '' }]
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
      planId: quote.poolId && typeof quote.poolId === 'object' ? undefined : undefined,
    },
  });

  const { control, watch } = form;
  const message = watch('message');
  const startDate = watch('startDate');
  const startTime = watch('startTime');

  const [showSuccessModal, setShowSuccessModal] = useState(false);
  const [msgError, setMsgError] = useState(false);

  const parsedLines = lines.map((l) => {
    // Quantities may be fractional (a technician's "Labour (1.5 hours)" line is qty 1.5).
    const qtyParsed = parseFloat(l.qtyStr);
    const qtyNum = qtyParsed > 0 ? Math.round(qtyParsed * 100) / 100 : 1;
    const priceNum = parseFloat(l.priceStr) || 0;
    return { ...l, qtyNum, priceNum, rowTotal: qtyNum * priceNum };
  });

  const anyUnpriced = parsedLines.some((l) => !l.description.trim() || !l.qtyStr.trim() || l.priceNum <= 0);
  const subtotal = parsedLines.reduce((s, l) => s + l.rowTotal, 0);
  const vat = subtotal * 0.21;
  const total = subtotal + vat;

  const updateLine = (i: number, field: keyof LineDraft, value: string) => {
    setLines((prev) => prev.map((l, idx) => (idx === i ? { ...l, [field]: value } : l)));
  };

  const handleAddLine = () => setLines((prev) => [...prev, { description: '', qtyStr: '1', priceStr: '' }]);

  const handleDeleteLine = (index: number) => {
    setLines((prev) => (prev.length <= 1 ? [{ description: '', qtyStr: '1', priceStr: '' }] : prev.filter((_, idx) => idx !== index)));
  };

  const buildItems = () => parsedLines.map((l) => ({ description: l.description, quantity: l.qtyNum, unitPrice: l.priceNum }));

  const handleSaveForLater = async () => {
    if (anyUnpriced) {
      toast.error('Please provide a description, quantity and price for every line item.');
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
      toast.error('Please provide a valid price for all line items.');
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
        <span className="text-[#9A9CA3]">{quote.title || quote.kind}</span>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-[1fr_440px] gap-6 items-start">
        <div className="bg-white rounded-2xl border border-[#E8E8E4] overflow-hidden shadow-sm">
          <div className="px-6 py-5 border-b border-[#E8E8E4]">
            <h2 className="text-lg font-semibold text-[#16171A]">{quote.title || quote.kind}</h2>
            <div className="text-sm text-[#9A9CA3] mt-1">
              {customerName(quote)} · {poolName(quote)}
            </div>
            <div className="text-sm text-[#9A9CA3] mt-0.5">
              Reported by {reporterName(quote)}, {quote.waitingDays} day{quote.waitingDays === 1 ? '' : 's'} ago
            </div>
          </div>

          <div className="px-6 py-5 space-y-6">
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
                  </SelectItem>
                ))}
              </FormSelect>
            )}

            <div className="overflow-x-auto">
              <table className="w-full border-collapse min-w-[340px]">
                <thead>
                  <tr className="border-b border-[#E8E8E4]">
                    <th className="text-left text-xs font-medium pb-2 text-[#9A9CA3]">Description</th>
                    <th className="text-center text-xs font-medium pb-2 pl-2 text-[#9A9CA3] w-[54px]">Qty</th>
                    <th className="text-left text-xs font-medium pb-2 pl-2 text-[#9A9CA3] w-[105px]">Price</th>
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
                          onChange={(e) =>
                            updateLine(i, 'qtyStr', e.target.value.replace(',', '.').replace(/[^0-9.]/g, '').replace(/(\..*)\./g, '$1'))
                          }
                          className="w-full px-1 h-8 text-sm rounded-lg bg-[#F4F4F2] border border-[#E8E8E4] text-[#16171A] text-center tabular-nums outline-none focus-visible:ring-0 focus-visible:border-[#1668D6] shadow-none transition-colors"
                        />
                      </td>
                      <td className="py-2.5 px-1 w-[105px]">
                        <div className="flex items-center h-8 rounded-lg bg-[#F4F4F2] border border-[#E8E8E4] overflow-hidden focus-within:border-[#1668D6] transition-colors">
                          <span className="pl-2.5 pr-1 text-sm text-[#9A9CA3] select-none">€</span>
                          <Input
                            type="text"
                            value={line.priceStr}
                            placeholder="0.00"
                            onChange={(e) => updateLine(i, 'priceStr', e.target.value.replace(/[^0-9.]/g, ''))}
                            onBlur={(e) => {
                              const n = parseFloat(e.target.value);
                              if (!isNaN(n)) updateLine(i, 'priceStr', n.toFixed(2));
                            }}
                            className="w-full h-full border-none pr-2 text-sm text-[#16171A] tabular-nums outline-none bg-transparent shadow-none focus-visible:ring-0"
                          />
                        </div>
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

            <div>
              <button type="button" onClick={handleAddLine} className="text-xs font-medium text-[#1668D6] hover:underline cursor-pointer">
                + Add line item
              </button>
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

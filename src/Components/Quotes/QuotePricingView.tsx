import { useState } from 'react';
import { IQuote, IQuoteLineItem } from '@/types';
import { DEFAULT_LINES } from './data';
import { PhotosSection } from './PhotosSection';
import { DatePicker } from '@/Components/ui/CustomUi/ReuseForm/ReuseDatePicker';
import { ReuseTimePicker } from '@/Components/ui/CustomUi/ReuseForm/ReuseTimePicker';
import QuoteSuccessModal from './QuoteSuccessModal';
import { toast } from 'sonner';
import { Minus } from 'lucide-react';

// TODO: wire to useUpdateQuoteMutation once the endpoint exists.
// import { useUpdateQuoteMutation } from '@/redux/features/quotes/quotesApi';
// import tryCatchWrapper from '@/utils/tryCatchWrapper';

interface QuotePricingViewProps {
  quote: IQuote;
  onBack: () => void;
  onQuoteSent?: (quoteId: number | string, updatedData: Partial<IQuote>) => void;
}

export function QuotePricingView({
  quote,
  onBack,
  onQuoteSent,
}: QuotePricingViewProps) {
  // TODO: wire to useUpdateQuoteMutation once the endpoint exists.
  // const [updateQuote] = useUpdateQuoteMutation();

  const [lines, setLines] = useState<IQuoteLineItem[]>(() => {
    if (quote.lines && quote.lines.length > 0) {
      return quote.lines.map((l) => ({ ...l }));
    }
    if (DEFAULT_LINES[quote.what]) {
      return DEFAULT_LINES[quote.what].map((l) => ({ ...l }));
    }
    return [{ desc: '', qty: '1', price: '' }];
  });

  const [message, setMessage] = useState(
    quote.customerMessage ||
    (quote.techMessage
      ? `${quote.techMessage}\n\nWe can carry out the work at a time that suits you. The job usually takes about two hours.`
      : "We can carry out the work at a time that suits you. The job usually takes about two hours.")
  );

  const [validFor, setValidFor] = useState(quote.validFor || '14 days');

  // Date parsing for ReuseDatePicker
  const [startDate, setStartDate] = useState<Date | undefined>(() => {
    if (quote.canStartOn) {
      const parts = quote.canStartOn.split('/');
      if (parts.length === 3) {
        return new Date(parseInt(parts[2]), parseInt(parts[1]) - 1, parseInt(parts[0]));
      }
    }
    return new Date(2026, 8, 19);
  });

  // Time for ReuseTimePicker
  const [startTime, setStartTime] = useState<Date | undefined>(() => {
    const d = new Date();
    d.setHours(9, 0, 0, 0);
    return d;
  });

  const [showSuccessModal, setShowSuccessModal] = useState(false);
  const [msgError, setMsgError] = useState(false);

  const parsedLines = lines.map((l) => {
    const qtyStr = String(l.qty || '');
    const priceStr = String(l.price || '');
    const qtyNum = Math.max(1, parseInt(qtyStr, 10) || 0);
    const priceNum = parseFloat(priceStr) || 0;
    return {
      ...l,
      qtyStr,
      priceStr,
      qtyNum,
      priceNum,
      rowTotal: qtyNum * priceNum,
    };
  });

  const anyUnpriced = parsedLines.some((l) => !l.qtyStr.trim() || l.priceNum <= 0);
  const subtotal = parsedLines.reduce((s, l) => s + l.rowTotal, 0);
  const vat = subtotal * 0.21;
  const total = subtotal + vat;

  const updateLine = (i: number, field: keyof IQuoteLineItem, value: string) => {
    setLines((prev) =>
      prev.map((l, idx) => (idx === i ? { ...l, [field]: value } : l))
    );
  };

  const handleAddLine = () => {
    setLines((prev) => [...prev, { desc: '', qty: '1', price: '' }]);
  };

  const handleDeleteLine = (index: number) => {
    setLines((prev) => {
      if (prev.length <= 1) {
        return [{ desc: '', qty: '1', price: '' }];
      }
      return prev.filter((_, idx) => idx !== index);
    });
  };

  const handleSaveForLater = async () => {
    // TODO: wire to useUpdateQuoteMutation once the endpoint exists.
    /*
    await tryCatchWrapper(
      updateQuote,
      {
        id: quote.id,
        data: {
          lines: parsedLines.map((l) => ({ desc: l.desc, qty: l.qtyNum, price: l.priceNum })),
          customerMessage: message,
          validFor,
        },
      },
      { toastSuccessMessage: 'Quote saved for later' }
    );
    */
    toast.success('Quote draft saved successfully');
    onBack();
  };

  const handleSendToCustomer = () => {
    if (!message.trim()) {
      setMsgError(true);
      return;
    }
    if (anyUnpriced) {
      toast.error('Please provide a valid price for all line items.');
      return;
    }
    setMsgError(false);
    setShowSuccessModal(true);
  };

  const handleBackToQuotesFromModal = async () => {
    // Format start date as dd/MM/yyyy
    const formattedDate = startDate
      ? `${String(startDate.getDate()).padStart(2, '0')}/${String(
        startDate.getMonth() + 1
      ).padStart(2, '0')}/${startDate.getFullYear()}`
      : '19/09/2026';

    const formattedAmount = `€${Math.round(total).toLocaleString()}`;

    // TODO: wire to useUpdateQuoteMutation once the endpoint exists.
    /*
    await tryCatchWrapper(
      updateQuote,
      {
        id: quote.id,
        data: {
          status: 'Sent to customer',
          amount: formattedAmount,
          lines: parsedLines.map((l) => ({ desc: l.desc, qty: l.qtyNum, price: l.priceNum })),
          customerMessage: message,
          validFor,
          canStartOn: formattedDate,
        },
      },
      { toastLoadingMessage: 'Sending quote...' }
    );
    */

    onQuoteSent?.(quote.id, {
      status: 'Sent to customer',
      amount: formattedAmount,
      subtotal,
      vat,
      totalAmount: total,
      lines: parsedLines.map((l) => ({
        desc: l.desc,
        qty: l.qtyNum,
        price: l.priceNum,
        total: l.rowTotal,
      })),
      customerMessage: message,
      validFor,
      canStartOn: formattedDate,
      sentDate: 'Today',
      expiresDate: 'In 14 days',
      viewedByCustomer: 'Not yet',
    });

    setShowSuccessModal(false);
    onBack();
  };

  return (
    <div className="flex flex-col gap-6">
      {/* Breadcrumb Navigation */}
      <div className="flex items-center gap-2.5 text-sm">
        <button
          onClick={onBack}
          className="text-[#1668D6] font-medium hover:underline cursor-pointer"
        >
          ← Quotes
        </button>
        <span className="text-[#D6D6D0]">/</span>
        <span className="text-[#9A9CA3]">{quote.what}</span>
      </div>

      {/* Main Two-Column Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-[1fr_440px] gap-6 items-start">
        {/* Left Column: Job & Technical Details */}
        <div className="bg-white rounded-2xl border border-[#E8E8E4] overflow-hidden shadow-sm">
          {/* Header */}
          <div className="px-6 py-5 border-b border-[#E8E8E4]">
            <h2 className="text-lg font-semibold text-[#16171A]">{quote.what}</h2>
            <div className="text-sm text-[#9A9CA3] mt-1">
              {quote.customer} · {quote.pool}
            </div>
            <div className="text-sm text-[#9A9CA3] mt-0.5">
              Reported by {quote.reporter}
              {quote.waiting ? `, ${quote.waiting} ago` : ''}
            </div>
          </div>

          {/* Body Content */}
          <div className="px-6 py-5 space-y-6">
            {/* 4-Item Grid */}
            <div className="grid grid-cols-2 gap-4 text-sm">
              <div>
                <div className="font-medium mb-1 text-[#9A9CA3] text-xs uppercase tracking-wider">
                  PART NEEDED
                </div>
                <div className="text-[#16171A] font-medium">
                  {quote.partNeeded || 'AstralPool Victoria Plus pump'}
                </div>
              </div>
              <div>
                <div className="font-medium mb-1 text-[#9A9CA3] text-xs uppercase tracking-wider">
                  HOW MANY
                </div>
                <div className="text-[#16171A] font-medium">{quote.howMany ?? 1}</div>
              </div>
              <div>
                <div className="font-medium mb-1 text-[#9A9CA3] text-xs uppercase tracking-wider">
                  TIME NEEDED
                </div>
                <div className="text-[#16171A] font-medium">{quote.timeNeeded || '2 hours'}</div>
              </div>
              <div>
                <div className="font-medium mb-1 text-[#9A9CA3] text-xs uppercase tracking-wider">
                  HOW URGENT
                </div>
                <div className="text-[#16171A] font-medium">
                  {quote.howUrgent || 'Should be done soon'}
                </div>
              </div>
            </div>

            {/* Photos Section */}
            <PhotosSection quoteId={quote.id} photos={quote.photos} />

            {/* Note to Office */}
            {quote.techNote && (
              <div>
                <div className="font-medium mb-1.5 text-[#9A9CA3] text-xs uppercase tracking-wider">
                  NOTE TO THE OFFICE
                </div>
                <div className="text-sm p-3.5 rounded-xl bg-[#F4F4F2] text-[#3A3B40] leading-relaxed">
                  "{quote.techNote}"
                </div>
              </div>
            )}

            {/* Technician Message */}
            {quote.techMessage && (
              <div>
                <div className="font-medium mb-1.5 text-[#9A9CA3] text-xs uppercase tracking-wider">
                  WHAT THE TECHNICIAN TOLD THE CUSTOMER
                </div>
                <div className="text-sm p-3.5 rounded-xl bg-[#F4F4F2] text-[#3A3B40] leading-relaxed">
                  "{quote.techMessage}"
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Right Column: Pricing Breakdown & Quote Form */}
        <div className="bg-white rounded-2xl border border-[#E8E8E4] overflow-hidden shadow-sm">
          <div className="px-6 py-5 border-b border-[#E8E8E4]">
            <h2 className="text-lg font-semibold text-[#16171A]">What are we charging?</h2>
          </div>

          <div className="px-6 py-5 space-y-5">
            {/* Line Items Table */}
            <div className="overflow-x-auto">
              <table className="w-full border-collapse">
                <thead>
                  <tr className="border-b border-[#E8E8E4]">
                    <th className="text-left text-xs font-medium pb-2 text-[#9A9CA3]">
                      Description
                    </th>
                    <th className="text-center text-xs font-medium pb-2 pl-2 text-[#9A9CA3] w-[54px]">
                      Qty
                    </th>
                    <th className="text-left text-xs font-medium pb-2 pl-2 text-[#9A9CA3] w-[105px]">
                      Price
                    </th>
                    <th className="text-right text-xs font-medium pb-2 text-[#9A9CA3] w-[85px]">
                      Total
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {parsedLines.map((line, i) => (
                    <tr key={i} className="border-b border-[#E8E8E4]/70 group">
                      <td className="py-2.5 pr-2">
                        <input
                          type="text"
                          value={line.desc}
                          onChange={(e) => updateLine(i, 'desc', e.target.value)}
                          placeholder="Item description"
                          className="w-full px-2.5 h-8 text-sm rounded-lg bg-[#F4F4F2] border border-[#E8E8E4] text-[#16171A] outline-none focus:border-[#1668D6] transition-colors"
                        />
                      </td>
                      <td className="py-2.5 px-1 w-[54px]">
                        <input
                          type="text"
                          value={line.qtyStr}
                          onChange={(e) =>
                            updateLine(i, 'qty', e.target.value.replace(/[^0-9]/g, ''))
                          }
                          className="w-full px-1 h-8 text-sm rounded-lg bg-[#F4F4F2] border border-[#E8E8E4] text-[#16171A] text-center tabular-nums outline-none focus:border-[#1668D6] transition-colors"
                        />
                      </td>
                      <td className="py-2.5 px-1 w-[105px]">
                        <div className="flex items-center h-8 rounded-lg bg-[#F4F4F2] border border-[#E8E8E4] overflow-hidden focus-within:border-[#1668D6] transition-colors">
                          <span className="pl-2.5 pr-1 text-sm text-[#9A9CA3] select-none">
                            €
                          </span>
                          <input
                            type="text"
                            value={line.priceStr}
                            placeholder="0.00"
                            onChange={(e) =>
                              updateLine(i, 'price', e.target.value.replace(/[^0-9.]/g, ''))
                            }
                            onBlur={(e) => {
                              const n = parseFloat(e.target.value);
                              if (!isNaN(n)) updateLine(i, 'price', n.toFixed(2));
                            }}
                            className="w-full pr-2 text-sm text-[#16171A] tabular-nums outline-none bg-transparent"
                          />
                        </div>
                      </td>
                      <td className="py-2.5 text-right text-sm font-medium tabular-nums pl-1 w-[85px] text-[#16171A]">
                        {line.priceNum > 0 ? (
                          <div className="flex items-center justify-end gap-1.5">
                            <span>€{line.rowTotal.toFixed(2)}</span>
                            <button
                              type="button"
                              onClick={() => handleDeleteLine(i)}
                              className="opacity-0 group-hover:opacity-100 focus:opacity-100 text-[#9A9CA3] hover:text-[#D6493C] hover:bg-red-50 p-1 rounded cursor-pointer transition-all"
                              title="Remove line item"
                              aria-label="Remove line item"
                            >
                              <Minus size={14} strokeWidth={2.5} />
                            </button>
                          </div>
                        ) : (
                          <div className="flex justify-end">
                            <button
                              type="button"
                              onClick={() => handleDeleteLine(i)}
                              className="inline-flex items-center justify-center text-sm font-medium text-[#16171A] hover:text-[#D6493C] hover:bg-red-50 px-2 py-0.5 rounded cursor-pointer transition-colors select-none"
                              title="Remove line item"
                              aria-label="Remove line item"
                            >
                              —
                            </button>
                          </div>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Add Line Item Button */}
            <div>
              <button
                type="button"
                onClick={handleAddLine}
                className="text-xs font-medium text-[#1668D6] hover:underline cursor-pointer"
              >
                + Add line item
              </button>
            </div>

            {/* Subtotal & Totals */}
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

            {/* Date & Validity Fields */}
            <div className="grid grid-cols-2 gap-3 pt-2">
              <div>
                <label className="block text-xs font-medium mb-1.5 text-[#6B6D75]">
                  Quote valid for
                </label>
                <select
                  value={validFor}
                  onChange={(e) => setValidFor(e.target.value)}
                  className="w-full px-3 h-10 text-sm rounded-lg bg-[#F4F4F2] border border-[#E8E8E4] text-[#16171A] outline-none cursor-pointer focus:border-[#1668D6]"
                >
                  <option value="7 days">7 days</option>
                  <option value="14 days">14 days</option>
                  <option value="30 days">30 days</option>
                  <option value="60 days">60 days</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-medium mb-1.5 text-[#6B6D75]">
                  Can start on
                </label>
                <DatePicker
                  value={startDate}
                  onChange={(date) => setStartDate(date)}
                  formatString="dd/MM/yyyy"
                  className="w-full p-0 flex justify-start"
                  triggerClassName="w-full h-10 bg-[#F4F4F2] border border-[#E8E8E4] rounded-lg text-sm text-[#16171A] justify-start shadow-none font-normal px-3"
                />
              </div>
            </div>

            {/* Optional Time Picker */}
            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label className="text-xs font-medium text-[#6B6D75]">
                  Preferred start time (optional)
                </label>
              </div>
              <ReuseTimePicker
                value={startTime}
                onChange={(time) => setStartTime(time)}
                className="w-full"
                triggerClassName="w-full h-10 bg-[#F4F4F2] border border-[#E8E8E4] rounded-lg text-sm text-[#16171A] justify-start shadow-none font-normal px-3"
              />
            </div>

            {/* Message to Customer */}
            <div>
              <label className="block text-xs font-medium mb-1.5 text-[#6B6D75]">
                Message to the customer
              </label>
              <textarea
                value={message}
                onChange={(e) => {
                  setMessage(e.target.value);
                  if (e.target.value.trim()) setMsgError(false);
                }}
                rows={4}
                placeholder="Write a short message for the customer explaining the work and why it's needed..."
                className={`w-full p-3 text-sm rounded-xl bg-[#F4F4F2] border ${msgError ? 'border-[#D6493C]' : 'border-[#E8E8E4]'
                  } text-[#16171A] outline-none min-h-[100px] resize-y focus:border-[#1668D6] transition-colors leading-relaxed`}
              />
              {msgError ? (
                <div className="text-xs mt-1 text-[#D6493C]">
                  Please write a short message for the customer.
                </div>
              ) : (
                <div className="text-xs mt-1.5 text-[#9A9CA3]">
                  This is what the customer sees with the price.
                </div>
              )}
            </div>

            {/* Action Buttons */}
            <div className="flex gap-3 pt-2">
              <button
                type="button"
                onClick={handleSaveForLater}
                className="flex-1 h-10 text-sm font-medium rounded-lg bg-[#F4F4F2] text-[#3A3B40] border border-[#E8E8E4] hover:bg-[#EAEAE8] transition-colors cursor-pointer"
              >
                Save for later
              </button>
              <button
                type="button"
                onClick={handleSendToCustomer}
                disabled={anyUnpriced}
                className={`flex-1 h-10 text-sm font-medium rounded-lg text-white transition-colors ${anyUnpriced
                  ? 'bg-[#1668D6]/50 cursor-not-allowed'
                  : 'bg-[#1668D6] hover:bg-[#1357b3] cursor-pointer'
                  }`}
              >
                Send to customer
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Quote Sent Confirmation Modal */}
      <QuoteSuccessModal
        open={showSuccessModal}
        customerName={quote.customer}
        onBackToQuotes={handleBackToQuotesFromModal}
      />
    </div>
  );
}

export default QuotePricingView;

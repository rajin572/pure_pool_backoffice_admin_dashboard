import { useState } from 'react';
import { IQuote } from '@/types';
import { PhotosSection } from './PhotosSection';
import Tag from '@/Components/ui/CustomUi/ReuseTag';
import ConfirmModal from '@/Components/ui/CustomUi/Modal/ConfirmModal';
import { toast } from 'sonner';

// TODO: wire to useSendReminderQuoteMutation / useUpdateQuoteMutation once the endpoint exists.
// import { useSendReminderQuoteMutation, useUpdateQuoteMutation } from '@/redux/features/quotes/quotesApi';
// import tryCatchWrapper from '@/utils/tryCatchWrapper';

interface SentQuoteViewProps {
  quote: IQuote;
  onBack: () => void;
  onChangeAndResend?: (quote: IQuote) => void;
  onQuoteCancelled?: (quoteId: number | string) => void;
  onReminderSent?: (quoteId: number | string) => void;
}

export function SentQuoteView({
  quote,
  onBack,
  onChangeAndResend,
  onQuoteCancelled,
  onReminderSent,
}: SentQuoteViewProps) {
  // TODO: wire to useSendReminderQuoteMutation once the endpoint exists.
  // const [sendReminder] = useSendReminderQuoteMutation();
  // const [updateQuote] = useUpdateQuoteMutation();

  const [reminderSent, setReminderSent] = useState(Boolean(quote.reminderSent));
  const [cancelModalOpen, setCancelModalOpen] = useState(false);

  // Default lines if none provided
  const lines =
    quote.lines && quote.lines.length > 0
      ? quote.lines
      : [
        { desc: 'Sand filter cartridge', qty: 1, price: 180.0, total: 180.0 },
        { desc: 'Filter housing seal', qty: 2, price: 14.0, total: 28.0 },
        { desc: 'Labour (1.5 hours)', qty: 1, price: 72.0, total: 72.0 },
        { desc: 'Disposal fee', qty: 1, price: 20.0, total: 20.0 },
      ];

  const calculatedSubtotal = lines.reduce(
    (acc, item) =>
      acc + (item.total !== undefined ? item.total : Number(item.qty) * Number(item.price)),
    0
  );

  const subtotal = quote.subtotal !== undefined ? quote.subtotal : calculatedSubtotal;
  const vat = quote.vat !== undefined ? quote.vat : subtotal * 0.21;
  const total = quote.totalAmount !== undefined ? quote.totalAmount : subtotal + vat;

  const handleSendReminder = async () => {
    // TODO: wire to useSendReminderQuoteMutation once the endpoint exists.
    /*
    await tryCatchWrapper(
      sendReminder,
      quote.id,
      { toastSuccessMessage: `Reminder sent to ${quote.customer}` }
    );
    */
    setReminderSent(true);
    onReminderSent?.(quote.id);
    toast.success(`Reminder sent to ${quote.customer}`);
  };

  const handleConfirmCancel = async () => {
    // TODO: wire to useUpdateQuoteMutation once the endpoint exists.
    /*
    await tryCatchWrapper(
      updateQuote,
      { id: quote.id, data: { status: 'Turned down' } },
      { toastSuccessMessage: 'Quote cancelled' }
    );
    */
    setCancelModalOpen(false);
    onQuoteCancelled?.(quote.id);
    toast.success(`Quote for ${quote.customer} has been cancelled.`);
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
      <div className="grid grid-cols-1 lg:grid-cols-[1fr_400px] gap-6 items-start">
        {/* Left Column: Quote Details & Message */}
        <div className="bg-white rounded-2xl border border-[#E8E8E4] overflow-hidden shadow-sm">
          {/* Header */}
          <div className="px-6 py-5 border-b border-[#E8E8E4] flex items-start justify-between">
            <div>
              <h2 className="text-lg font-semibold text-[#16171A]">{quote.what}</h2>
              <div className="text-sm text-[#9A9CA3] mt-1">
                {quote.customer} · {quote.pool}
              </div>
              <div className="text-sm text-[#9A9CA3] mt-0.5">
                Reported by {quote.reporter}
              </div>
            </div>

            {/* Status Tag */}
            <div>
              {quote.status === 'Sent to customer' && (
                <Tag className="bg-[#FEF6E7] text-[#C77A0A] font-medium text-xs rounded-full px-3 py-1">
                  Sent to customer
                </Tag>
              )}
              {quote.status === 'Accepted' && (
                <Tag
                  theme="success"
                  className="bg-[#ECFAF4] text-[#0F9F6E] font-medium text-xs rounded-full px-3 py-1"
                >
                  Accepted
                </Tag>
              )}
              {quote.status === 'Turned down' && (
                <Tag
                  theme="error"
                  className="bg-[#FDEDED] text-[#D6493C] font-medium text-xs rounded-full px-3 py-1"
                >
                  Turned down
                </Tag>
              )}
            </div>
          </div>

          {/* Body */}
          <div className="px-6 py-5 space-y-6">
            {/* 3 Stat Cards */}
            <div className="grid grid-cols-3 gap-4">
              <div className="rounded-xl p-4 bg-[#F4F4F2]">
                <div className="text-xs text-[#9A9CA3] mb-0.5">Sent</div>
                <div className="text-sm font-medium text-[#16171A]">
                  {quote.sentDate || '12 Aug 2026'}
                </div>
              </div>
              <div className="rounded-xl p-4 bg-[#F4F4F2]">
                <div className="text-xs text-[#9A9CA3] mb-0.5">Expires</div>
                <div className="text-sm font-medium text-[#16171A]">
                  {quote.expiresDate || '26 Aug 2026'}
                </div>
              </div>
              <div className="rounded-xl p-4 bg-[#F4F4F2]">
                <div className="text-xs text-[#9A9CA3] mb-0.5">Viewed by customer</div>
                <div className="text-sm font-medium text-[#16171A]">
                  {quote.viewedByCustomer || 'Yes, 13 Aug'}
                </div>
              </div>
            </div>

            {/* Photos Section */}
            <PhotosSection quoteId={quote.id} photos={quote.photos} />

            {/* Message to Customer */}
            <div>
              <div className="text-xs font-semibold uppercase tracking-wider mb-2 text-[#9A9CA3]">
                MESSAGE TO CUSTOMER
              </div>
              <div className="text-sm p-4 rounded-xl bg-[#FAFAF9] border border-[#E8E8E4] text-[#3A3B40] leading-relaxed">
                "
                {quote.customerMessage ||
                  'Your pool filter needs replacing. The current one is no longer effective and is reducing the circulation efficiency. We recommend replacing it now before it causes further issues.'}
                "
              </div>
            </div>
          </div>
        </div>

        {/* Right Column: Quote Breakdown & Actions */}
        <div className="bg-white rounded-2xl border border-[#E8E8E4] overflow-hidden shadow-sm">
          <div className="px-6 py-5 border-b border-[#E8E8E4]">
            <h2 className="text-base font-semibold text-[#16171A]">Quote breakdown</h2>
          </div>

          <div className="px-6 py-5">
            <table className="w-full mb-4 border-collapse">
              <thead>
                <tr className="border-b border-[#E8E8E4]">
                  <th className="text-left text-xs font-medium pb-2 text-[#9A9CA3]">
                    Description
                  </th>
                  <th className="text-right text-xs font-medium pb-2 pr-2 text-[#9A9CA3] w-12">
                    Qty
                  </th>
                  <th className="text-right text-xs font-medium pb-2 text-[#9A9CA3] w-24">
                    Total
                  </th>
                </tr>
              </thead>
              <tbody>
                {lines.map((line, i) => {
                  const lineTotal =
                    line.total !== undefined
                      ? Number(line.total)
                      : Number(line.qty) * Number(line.price);
                  return (
                    <tr key={i} className="border-b border-[#E8E8E4]/70">
                      <td className="py-2.5 text-sm text-[#3A3B40]">{line.desc}</td>
                      <td className="py-2.5 text-sm text-right pr-2 tabular-nums text-[#6B6D75]">
                        {line.qty}
                      </td>
                      <td className="py-2.5 text-sm text-right tabular-nums font-medium text-[#16171A]">
                        €{lineTotal.toFixed(2)}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>

            {/* Calculations */}
            <div className="space-y-1.5 pt-3 mb-6 border-t border-[#E8E8E4]">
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

            {/* Action Buttons */}
            {quote.status === 'Sent to customer' ? (
              <div className="space-y-2.5">
                {reminderSent ? (
                  <div className="text-center text-sm py-2.5 px-4 rounded-lg bg-[#ECFAF4] text-[#0F9F6E] font-normal">
                    Reminder sent to {quote.customer}
                  </div>
                ) : (
                  <button
                    type="button"
                    onClick={handleSendReminder}
                    className="w-full h-10 text-sm font-medium rounded-lg cursor-pointer transition-colors bg-[#EEF4FD] text-[#1668D6] border border-[#D0E3F9] hover:bg-[#DCEBFD]"
                  >
                    Send a reminder
                  </button>
                )}

                <button
                  type="button"
                  onClick={() => onChangeAndResend?.(quote)}
                  className="w-full h-10 text-sm font-medium rounded-lg cursor-pointer transition-colors bg-[#F4F4F2] text-[#3A3B40] border border-[#E8E8E4] hover:bg-[#EAEAE8]"
                >
                  Change and resend
                </button>

                <button
                  type="button"
                  onClick={() => setCancelModalOpen(true)}
                  className="w-full h-10 text-sm font-medium rounded-lg cursor-pointer transition-colors text-[#D6493C] hover:bg-red-50"
                >
                  Cancel
                </button>
              </div>
            ) : (
              <button
                type="button"
                onClick={onBack}
                className="w-full h-10 text-sm font-medium rounded-lg cursor-pointer transition-colors bg-[#F4F4F2] text-[#3A3B40] border border-[#E8E8E4] hover:bg-[#EAEAE8]"
              >
                Back to quotes
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Confirm Cancellation Modal */}
      <ConfirmModal<IQuote>
        open={cancelModalOpen}
        onCancel={() => setCancelModalOpen(false)}
        currentRecord={quote}
        onConfirm={handleConfirmCancel}
        title="Cancel Quote"
        description={`Are you sure you want to cancel the quote for ${quote.customer}?`}
        confirmText="Cancel Quote"
        cancelText="Keep Quote"
        variant="danger"
        iconPreset="delete"
        withReason={false}
      />
    </div>
  );
}

export default SentQuoteView;

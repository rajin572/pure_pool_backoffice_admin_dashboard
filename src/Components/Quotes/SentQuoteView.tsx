import { useState } from 'react';
import { IQuote, QUOTE_KIND_LABEL } from '@/types';
import { PhotosSection } from './PhotosSection';
import QuoteProgress from './QuoteProgress';
import IssueRepairBalanceModal from './IssueRepairBalanceModal';
import ShareQuoteButtons from './ShareQuoteButtons';
import Tag from '@/Components/ui/CustomUi/ReuseTag';
import ConfirmModal from '@/Components/ui/CustomUi/Modal/ConfirmModal';
import { useRemindQuoteMutation, useCancelQuoteMutation } from '@/redux/features/quotes/quotesApi';
import tryCatchWrapper from '@/utils/tryCatchWrapper';
import { euro } from '@/utils/instalments';

interface SentQuoteViewProps {
  quote: IQuote;
  onBack: () => void;
  onChangeAndResend?: () => void;
}

const customerName = (q: IQuote) => (q.customerId && typeof q.customerId === 'object' ? q.customerId.name : '—');
const reporterName = (q: IQuote) => (q.createdBy && typeof q.createdBy === 'object' ? q.createdBy.name : '—');
const byTechnician = (q: IQuote) => q.createdBy && typeof q.createdBy === 'object' && q.createdBy.role === 'TECHNICIAN';

const DECLINE_REASON_LABEL: Record<string, string> = {
  TOO_EXPENSIVE: 'Too expensive',
  ANOTHER_QUOTE: 'Getting another quote',
  NOT_NEEDED_NOW: 'Not needed right now',
  DISCUSS_FIRST: 'Wants to discuss first',
  OTHER: 'Other',
};

export function SentQuoteView({ quote, onBack, onChangeAndResend }: SentQuoteViewProps) {
  const [remindQuote, { isLoading: isReminding }] = useRemindQuoteMutation();
  const [cancelQuote, { isLoading: isCancelling }] = useCancelQuoteMutation();
  const [cancelModalOpen, setCancelModalOpen] = useState(false);
  const [balanceModalOpen, setBalanceModalOpen] = useState(false);

  const lines = quote.items;
  const subtotal = quote.subtotal ?? lines.reduce((acc, l) => acc + l.total, 0);
  const vat = quote.taxAmount ?? subtotal * 0.21;
  const total = quote.total ?? subtotal + vat;

  const handleSendReminder = async () => {
    await tryCatchWrapper(
      remindQuote,
      { params: { id: quote._id } },
      { toastLoadingMessage: 'Sending reminder...', toastSuccessMessage: `Reminder sent to ${customerName(quote)}` }
    );
  };

  const handleConfirmCancel = async () => {
    const res = await tryCatchWrapper(
      cancelQuote,
      { params: { id: quote._id }, body: {} },
      { toastLoadingMessage: 'Cancelling...', toastSuccessMessage: 'Quote cancelled' }
    );
    setCancelModalOpen(false);
    if (res?.success) onBack();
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

      <div className="grid grid-cols-1 lg:grid-cols-[1fr_400px] gap-6 items-start">
        <div className="bg-white rounded-2xl border border-[#E8E8E4] overflow-hidden shadow-sm">
          <div className="px-6 py-5 border-b border-[#E8E8E4] flex items-start justify-between">
            <div>
              <h2 className="text-lg font-semibold text-[#16171A]">{quote.title || QUOTE_KIND_LABEL[quote.kind]}</h2>
              <div className="text-sm text-[#9A9CA3] mt-1">{customerName(quote)}</div>
              <div className="text-sm text-[#9A9CA3] mt-0.5">
                {byTechnician(quote) ? 'Reported by' : 'Created by'} {reporterName(quote)}
              </div>
            </div>

            <div>
              {quote.status === 'SENT' && (
                <Tag className="bg-[#FEF6E7] text-[#C77A0A] font-medium text-xs rounded-full px-3 py-1">Sent to customer</Tag>
              )}
              {quote.status === 'ACCEPTED' && (
                <Tag theme="success" className="bg-[#ECFAF4] text-[#0F9F6E] font-medium text-xs rounded-full px-3 py-1">
                  Accepted
                </Tag>
              )}
              {quote.status === 'DECLINED' && (
                <Tag theme="error" className="bg-[#FDEDED] text-[#D6493C] font-medium text-xs rounded-full px-3 py-1">
                  Turned down
                </Tag>
              )}
              {['EXPIRED', 'CANCELLED'].includes(quote.status) && (
                <Tag className="bg-[#F2F4F7] text-[#344054] font-medium text-xs rounded-full px-3 py-1">{quote.status}</Tag>
              )}
            </div>
          </div>

          <div className="px-6 py-5 space-y-6">
            <div className="grid grid-cols-3 gap-4">
              <div className="rounded-xl p-4 bg-[#F4F4F2]">
                <div className="text-xs text-[#9A9CA3] mb-0.5">Sent</div>
                <div className="text-sm font-medium text-[#16171A]">{quote.sentAt ? new Date(quote.sentAt).toLocaleDateString() : '—'}</div>
              </div>
              <div className="rounded-xl p-4 bg-[#F4F4F2]">
                <div className="text-xs text-[#9A9CA3] mb-0.5">Expires</div>
                <div className="text-sm font-medium text-[#16171A]">{quote.validUntil ? new Date(quote.validUntil).toLocaleDateString() : '—'}</div>
              </div>
              <div className="rounded-xl p-4 bg-[#F4F4F2]">
                <div className="text-xs text-[#9A9CA3] mb-0.5">Viewed by customer</div>
                <div className="text-sm font-medium text-[#16171A]">{quote.viewedAt ? new Date(quote.viewedAt).toLocaleString([], { dateStyle: 'short', timeStyle: 'short' }) : 'Not yet'}</div>
              </div>
            </div>

            <PhotosSection photos={quote.photos} />

            <div>
              <div className="text-xs font-semibold uppercase tracking-wider mb-2 text-[#9A9CA3]">MESSAGE TO CUSTOMER</div>
              <div className="text-sm p-4 rounded-xl bg-[#FAFAF9] border border-[#E8E8E4] text-[#3A3B40] leading-relaxed">
                {quote.message ? `"${quote.message}"` : 'No message'}
              </div>
            </div>

            {quote.status === 'ACCEPTED' && quote.kind === 'INSTALLATION' && quote.contractId && <QuoteProgress quote={quote} />}

            {quote.status === 'DECLINED' && quote.declineReason && (
              <div>
                <div className="text-xs font-semibold uppercase tracking-wider mb-2 text-[#9A9CA3]">DECLINE REASON</div>
                <div className="text-sm p-4 rounded-xl bg-[#FDEDED] border border-[#F2D6D6] text-[#3A3B40] leading-relaxed">
                  {DECLINE_REASON_LABEL[quote.declineReason] || quote.declineReason}
                  {quote.declineNote ? ` — "${quote.declineNote}"` : ''}
                </div>
              </div>
            )}
          </div>
        </div>

        <div className="bg-white rounded-2xl border border-[#E8E8E4] overflow-hidden shadow-sm">
          <div className="px-6 py-5 border-b border-[#E8E8E4]">
            <h2 className="text-base font-semibold text-[#16171A]">Quote breakdown</h2>
          </div>

          <div className="px-6 py-5">
            <table className="w-full mb-4 border-collapse">
              <thead>
                <tr className="border-b border-[#E8E8E4]">
                  <th className="text-left text-xs font-medium pb-2 text-[#9A9CA3]">Description</th>
                  <th className="text-right text-xs font-medium pb-2 pr-2 text-[#9A9CA3] w-12">Qty</th>
                  <th className="text-right text-xs font-medium pb-2 text-[#9A9CA3] w-24">Total</th>
                </tr>
              </thead>
              <tbody>
                {lines.map((line, i) => (
                  <tr key={i} className="border-b border-[#E8E8E4]/70">
                    <td className="py-2.5 text-sm text-[#3A3B40]">
                      {line.description}
                      {!!line.discount && (
                        <div className="text-xs text-[#0F9F6E]">
                          {line.discountPercent}% off · −€{line.discount.toFixed(2)}
                        </div>
                      )}
                    </td>
                    <td className="py-2.5 text-sm text-right pr-2 tabular-nums text-[#6B6D75]">{line.quantity}</td>
                    <td className="py-2.5 text-sm text-right tabular-nums font-medium text-[#16171A]">€{line.total.toFixed(2)}</td>
                  </tr>
                ))}
              </tbody>
            </table>

            <div className="space-y-1.5 pt-3 mb-6 border-t border-[#E8E8E4]">
              <div className="flex justify-between text-sm">
                <span className="text-[#6B6D75]">Subtotal</span>
                <span className="tabular-nums text-[#16171A]">€{subtotal.toFixed(2)}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-[#6B6D75]">VAT {quote.taxRate ?? 21}%</span>
                <span className="tabular-nums text-[#16171A]">€{vat.toFixed(2)}</span>
              </div>
              <div className="flex justify-between text-base font-semibold pt-2 border-t border-[#E8E8E4]">
                <span className="text-[#16171A]">Total</span>
                <span className="tabular-nums text-[#16171A]">€{total.toFixed(2)}</span>
              </div>
            </div>

            {quote.paymentPlan === 'INSTALMENTS' && (quote.instalments?.length ?? 0) > 0 && (
              <div className="mb-6 rounded-xl bg-[#F4F4F2] px-4 py-3" translate="no">
                <div className="text-xs font-semibold uppercase tracking-wider text-[#9A9CA3] mb-2">
                  Payment: in {quote.instalments?.length} payments
                </div>
                <table className="w-full text-sm">
                  <tbody>
                    {quote.instalments?.map((i) => (
                      <tr key={i.number} className="border-b border-[#E8E8E4]/70 last:border-0">
                        <td className="py-1.5 text-[#3A3B40]">
                          Payment {i.number} of {quote.instalments?.length}
                          {i.number === 1 ? <span className="text-[#9A9CA3]"> · at signing</span> : ''}
                        </td>
                        <td className="py-1.5 text-right text-[#6B6D75] tabular-nums w-16">{i.percent} %</td>
                        <td className="py-1.5 text-right font-medium text-[#16171A] tabular-nums w-24">{euro(i.amount)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
                <div className="text-[11px] text-[#9A9CA3] mt-1">VAT included.</div>
              </div>
            )}
            {quote.kind === 'INSTALLATION' && quote.paymentPlan !== 'INSTALMENTS' && (
              <div className="mb-6 text-sm text-[#6B6D75]">
                Payment: <span className="font-medium text-[#16171A]">Single payment</span>
              </div>
            )}

            {['SENT', 'ACCEPTED'].includes(quote.status) && (
              <div className="mb-2.5">
                <ShareQuoteButtons quote={quote} />
              </div>
            )}
            {quote.status === 'SENT' ? (
              <div className="space-y-2.5">
                <button
                  type="button"
                  onClick={handleSendReminder}
                  disabled={isReminding}
                  className="w-full h-10 text-sm font-medium rounded-lg cursor-pointer transition-colors bg-[#EEF4FD] text-[#1668D6] border border-[#D0E3F9] hover:bg-[#DCEBFD]"
                >
                  {isReminding ? 'Sending...' : 'Send a reminder'}
                </button>

                <button
                  type="button"
                  onClick={onChangeAndResend}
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
            ) : quote.status === 'ACCEPTED' && quote.kind === 'REPAIR' && quote.repairBillingStatus === 'DEPOSIT_INVOICED' ? (
              <div className="space-y-2.5">
                <button
                  type="button"
                  onClick={() => setBalanceModalOpen(true)}
                  className="w-full h-10 text-sm font-medium rounded-lg cursor-pointer transition-colors bg-[#EEF4FD] text-[#1668D6] border border-[#D0E3F9] hover:bg-[#DCEBFD]"
                >
                  Issue balance invoice
                </button>
                <button
                  type="button"
                  onClick={onBack}
                  className="w-full h-10 text-sm font-medium rounded-lg cursor-pointer transition-colors bg-[#F4F4F2] text-[#3A3B40] border border-[#E8E8E4] hover:bg-[#EAEAE8]"
                >
                  Back to quotes
                </button>
              </div>
            ) : quote.status === 'DECLINED' || quote.status === 'CANCELLED' ? (
              <div className="space-y-2.5">
                <button
                  type="button"
                  onClick={onChangeAndResend}
                  className="w-full h-10 text-sm font-medium rounded-lg cursor-pointer transition-colors bg-[#F4F4F2] text-[#3A3B40] border border-[#E8E8E4] hover:bg-[#EAEAE8]"
                >
                  {quote.status === 'CANCELLED' ? 'Reopen and resend' : 'Change and resend'}
                </button>
                <button
                  type="button"
                  onClick={onBack}
                  className="w-full h-10 text-sm font-medium rounded-lg cursor-pointer transition-colors bg-[#F4F4F2] text-[#3A3B40] border border-[#E8E8E4] hover:bg-[#EAEAE8]"
                >
                  Back to quotes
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

      {balanceModalOpen && <IssueRepairBalanceModal quote={quote} onClose={() => setBalanceModalOpen(false)} />}

      <ConfirmModal<IQuote>
        open={cancelModalOpen}
        onCancel={() => setCancelModalOpen(false)}
        currentRecord={quote}
        onConfirm={handleConfirmCancel}
        title="Cancel Quote"
        description={`Are you sure you want to cancel the quote for ${customerName(quote)}?`}
        confirmText={isCancelling ? 'Cancelling...' : 'Cancel Quote'}
        cancelText="Keep Quote"
        variant="danger"
        iconPreset="delete"
        withReason={false}
      />
    </div>
  );
}

export default SentQuoteView;

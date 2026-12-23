import { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import Tag from '@/Components/ui/CustomUi/ReuseTag';
import SpinLoader from '@/Components/ui/CustomUi/SpinLoader';
import Container from '@/Components/ui/CustomUi/Container';
import { Button } from '@/Components/ui/button';
import { ArrowLeft } from 'lucide-react';
import { cn } from '@/lib/utils';
import { toast } from 'sonner';
import {
  useGetInvoiceByIdQuery,
  useIssueInvoiceMutation,
  useSendInvoiceReminderMutation,
  useVoidInvoiceMutation,
  useRecordManualPaymentMutation,
} from '@/redux/features/invoices/invoicesApi';
import { downloadPdf } from '@/utils/apiFiles';
import tryCatchWrapper from '@/utils/tryCatchWrapper';
import ConfirmModal from '@/Components/ui/CustomUi/Modal/ConfirmModal';
import { IInvoice } from '@/types';
import { invoiceWhatFor, invoicePaymentLabel } from '@/utils/invoiceLabels';

const nameOf = (v: { name: string } | string | null) => (v && typeof v === 'object' ? v.name : v || '—');
const money = (n: number, currency = 'EUR') =>
  new Intl.NumberFormat('en-IE', { style: 'currency', currency }).format(n || 0);

const STATUS_STYLE: Record<string, string> = {
  OVERDUE: 'bg-[#FDECEC] text-[#D6493C]',
  WAITING: 'bg-[#FEF6EE] text-[#B54708]',
  PAID: 'bg-[#EDFDF5] text-[#027A48]',
  DRAFT: 'bg-[#F2F4F7] text-[#344054]',
  VOID: 'bg-[#F2F4F7] text-[#6B6D75]',
};

const EVENT_LABEL: Record<string, string> = {
  ISSUED: 'Invoice sent',
  VIEWED: 'Viewed by customer',
  REMINDER_SENT: 'Reminder sent',
  PAID: 'Payment received',
  VOIDED: 'Voided',
};

export default function InvoiceDetailView() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [voidOpen, setVoidOpen] = useState(false);
  const [confirmAction, setConfirmAction] = useState<'send' | 'paid' | null>(null);
  const [downloading, setDownloading] = useState(false);

  const { data, isFetching, isError, error } = useGetInvoiceByIdQuery(id as string, {
    skip: !id,
    refetchOnMountOrArgChange: true,
  });
  const invoice = data?.data;

  const [issueInvoice, { isLoading: isIssuing }] = useIssueInvoiceMutation();
  const [sendReminder, { isLoading: isReminding }] = useSendInvoiceReminderMutation();
  const [voidInvoice, { isLoading: isVoiding }] = useVoidInvoiceMutation();
  const [recordManualPayment, { isLoading: isMarkingPaid }] = useRecordManualPaymentMutation();

  if (isFetching) {
    return (
      <div className="flex justify-center items-center py-20 min-h-[50vh]">
        <SpinLoader />
      </div>
    );
  }

  if (isError || !invoice) {
    return (
      <div className="space-y-6">
        <Container className="py-20 text-center">
          <p className="text-[#6B6D75] text-base mb-4">
            {(error as { data?: { error?: { message?: string } } })?.data?.error?.message || 'Invoice not found.'}
          </p>
          <button type="button" onClick={() => navigate('/admin/invoices')} className="text-[#1668D6] font-medium hover:underline cursor-pointer">
            ← Back to Invoices
          </button>
        </Container>
      </div>
    );
  }

  const handleIssue = async () => {
    setConfirmAction(null);
    await tryCatchWrapper(
      issueInvoice,
      { params: { id: invoice._id } },
      { toastLoadingMessage: 'Sending invoice...', toastSuccessMessage: 'Invoice sent to the customer' }
    );
  };

  const handleMarkAsPaid = async () => {
    setConfirmAction(null);
    await tryCatchWrapper(
      recordManualPayment,
      { params: { id: invoice._id } },
      { toastLoadingMessage: 'Recording payment...', toastSuccessMessage: 'Invoice marked as paid' }
    );
  };

  const handleSendReminder = async () => {
    await tryCatchWrapper(
      sendReminder,
      { params: { id: invoice._id } },
      { toastLoadingMessage: 'Sending reminder...', toastSuccessMessage: 'Payment reminder sent to customer' }
    );
  };

  const handleVoid = async (_record: IInvoice, reason?: string) => {
    const res = await tryCatchWrapper(
      voidInvoice,
      { params: { id: invoice._id }, body: { reason } },
      { toastLoadingMessage: 'Voiding invoice...', toastSuccessMessage: 'Invoice voided' }
    );
    if (res?.success) setVoidOpen(false);
  };

  const handleDownloadPdf = async () => {
    setDownloading(true);
    try {
      await downloadPdf(`/invoices/${invoice._id}/pdf`, { fileName: `${invoice.number}.pdf` });
    } catch (e) {
      toast.error(e instanceof Error ? e.message : 'Could not download the PDF');
    } finally {
      setDownloading(false);
    }
  };

  const canIssue = invoice.status === 'DRAFT';
  const canAct = invoice.status === 'ISSUED';
  const canVoid = invoice.status === 'DRAFT' || invoice.status === 'ISSUED';

  return (
    <div className="space-y-6">

      <Container className="py-8 space-y-6">
        <div className="flex items-center gap-2 text-sm text-[#6B6D75]">
          <button type="button" onClick={() => navigate('/admin/invoices')} className="hover:text-[#1668D6] transition-colors flex items-center gap-1 cursor-pointer font-medium text-[#1668D6]">
            <ArrowLeft className="size-4" /> Invoices
          </button>
          <span className="text-[#9A9CA3]">/</span>
          <span className="text-[#1A1A1E] font-medium">{invoice.number}</span>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
          <div className="lg:col-span-2 bg-white rounded-2xl border border-[#E8E8E4] p-6 shadow-xs space-y-6">
            <div>
              <div className="flex items-center justify-between gap-4">
                <h1 className="text-2xl font-bold text-[#1A1A1E] tracking-tight">{invoice.number}</h1>
                <Tag className={cn('font-medium text-xs rounded-full px-3 py-1 border-0', STATUS_STYLE[invoice.displayStatus] || STATUS_STYLE.DRAFT)}>
                  {invoice.displayStatus}
                </Tag>
              </div>
              <p className="text-sm text-[#6B6D75] mt-1">
                {nameOf(invoice.customerId)} · {invoiceWhatFor(invoice)}
                {invoice.instalmentNumber ? ` · ${invoicePaymentLabel(invoice)}` : ''}
                {invoice.poolId ? ` · ${nameOf(invoice.poolId)}` : ''}
              </p>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 py-4 border-t border-b border-[#E8E8E4]">
              <div>
                <p className="text-xs font-normal text-[#6B6D75]">Sent</p>
                <p className="text-base font-bold text-[#1A1A1E] mt-1">{invoice.issuedAt ? new Date(invoice.issuedAt).toLocaleDateString() : '—'}</p>
              </div>
              <div>
                <p className="text-xs font-normal text-[#6B6D75]">Due</p>
                <p className="text-base font-bold text-[#1A1A1E] mt-1">{invoice.dueAt ? new Date(invoice.dueAt).toLocaleDateString() : '—'}</p>
              </div>
              <div>
                <p className="text-xs font-normal text-[#6B6D75]">Amount</p>
                <p className="text-base font-bold text-[#1A1A1E] mt-1">{money(invoice.total, invoice.currency)}</p>
              </div>
              <div>
                <p className="text-xs font-normal text-[#6B6D75]">Days late</p>
                <p className={cn('text-base font-bold mt-1', invoice.displayStatus === 'OVERDUE' ? 'text-[#D6493C]' : 'text-[#1A1A1E]')}>
                  {invoice.displayStatus === 'OVERDUE' ? invoice.daysLate : '—'}
                </p>
              </div>
            </div>

            <div className="overflow-x-auto">
              <div className="min-w-[480px] sm:min-w-full">
                <div className="grid grid-cols-12 text-xs font-semibold text-[#6B6D75] uppercase tracking-wider py-3 border-b border-[#E8E8E4]">
                  <div className="col-span-6 sm:col-span-6">DESCRIPTION</div>
                  <div className="col-span-2 sm:col-span-2 text-left">QTY</div>
                  <div className="col-span-2 sm:col-span-2 text-left">UNIT PRICE</div>
                  <div className="col-span-2 sm:col-span-2 text-right">TOTAL</div>
                </div>

                <div className="divide-y divide-[#F2F2F0]">
                  {invoice.lineItems.length > 0 ? (
                    invoice.lineItems.map((item, i) => (
                      <div key={i} className="grid grid-cols-12 text-sm py-4 items-center">
                        <div className="col-span-6 sm:col-span-6 font-normal text-[#1A1A1E]">
                          {item.description}
                          {item.details && <div className="text-xs text-[#8C8E96] mt-0.5">{item.details}</div>}
                        </div>
                        <div className="col-span-2 sm:col-span-2 text-left text-[#6B6D75]">{item.quantity}</div>
                        <div className="col-span-2 sm:col-span-2 text-left text-[#6B6D75]">{money(item.unitPrice, invoice.currency)}</div>
                        <div className="col-span-2 sm:col-span-2 text-right font-semibold text-[#1A1A1E]">{money(item.total, invoice.currency)}</div>
                      </div>
                    ))
                  ) : (
                    <div className="py-6 text-center text-xs text-[#6B6D75]">No line items specified for this invoice.</div>
                  )}
                </div>

                <div className="flex flex-col items-end gap-1 pt-4 text-sm">
                  <div className="flex gap-8 text-[#6B6D75]">
                    <span>Subtotal</span>
                    <span className="text-[#1A1A1E] font-medium w-24 text-right">{money(invoice.subtotal, invoice.currency)}</span>
                  </div>
                  <div className="flex gap-8 text-[#6B6D75]">
                    <span>Tax</span>
                    <span className="text-[#1A1A1E] font-medium w-24 text-right">{money(invoice.taxAmount, invoice.currency)}</span>
                  </div>
                  <div className="flex gap-8 text-[#1A1A1E] font-bold">
                    <span>Total</span>
                    <span className="w-24 text-right">{money(invoice.total, invoice.currency)}</span>
                  </div>
                </div>
              </div>
            </div>

            {invoice.notes && (
              <div className="pt-4 border-t border-[#E8E8E4]">
                <p className="text-xs font-semibold text-[#6B6D75] uppercase tracking-wider mb-1">Notes</p>
                <p className="text-xs text-[#1A1A1E] leading-relaxed">{invoice.notes}</p>
              </div>
            )}
          </div>

          <div className="lg:col-span-1 space-y-4">
            <div className="bg-white rounded-2xl border border-[#E8E8E4] p-6 shadow-xs">
              <h3 className="text-sm font-bold text-[#1A1A1E] mb-5">Payment history</h3>

              <div className="space-y-5">
                {invoice.events.length === 0 ? (
                  <p className="text-xs text-[#8C8E96] italic">No events recorded yet.</p>
                ) : (
                  invoice.events.map((ev, i) => (
                    <div key={i} className="flex items-start gap-3">
                      <span className={cn('size-2 rounded-full mt-1.5 shrink-0', ev.type === 'PAID' ? 'bg-[#12B76A]' : ev.type === 'VOIDED' ? 'bg-[#D6493C]' : 'bg-[#D1D5DB]')} />
                      <div>
                        <p className="text-sm font-normal text-[#1A1A1E] leading-tight">{EVENT_LABEL[ev.type] || ev.type}</p>
                        <p className="text-xs text-[#6B6D75] mt-0.5">
                          {new Date(ev.at).toLocaleDateString()}
                          {ev.by && typeof ev.by === 'object' ? ` · ${ev.by.name}` : ''}
                          {ev.note ? ` · ${ev.note}` : ''}
                        </p>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>

            <div className="space-y-2.5">
              {canIssue && (
                <Button
                  type="button"
                  onClick={() => setConfirmAction('send')}
                  disabled={isIssuing}
                  className="w-full bg-[#1668D6] hover:bg-[#1255B0] text-white text-sm font-medium py-2.5 rounded-xl shadow-xs cursor-pointer"
                >
                  {isIssuing ? 'Sending...' : 'Send invoice'}
                </Button>
              )}

              {canAct && (
                <>
                  <Button
                    type="button"
                    onClick={() => setConfirmAction('paid')}
                    disabled={isMarkingPaid}
                    className="w-full bg-[#1668D6] hover:bg-[#1255B0] text-white text-sm font-medium py-2.5 rounded-xl shadow-xs cursor-pointer"
                  >
                    {isMarkingPaid ? 'Recording...' : 'Mark as paid'}
                  </Button>

                  <Button
                    type="button"
                    variant="outline"
                    onClick={handleSendReminder}
                    disabled={isReminding}
                    className="w-full bg-[#F4F4F2] hover:bg-[#EAEAE8] text-[#1A1A1E] text-sm font-medium py-2.5 rounded-xl border-0 shadow-none cursor-pointer"
                  >
                    {isReminding ? 'Sending...' : 'Send reminder'}
                  </Button>
                </>
              )}

              {canVoid && (
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setVoidOpen(true)}
                  className="w-full bg-[#FDECEC] hover:bg-[#FBD8D5] text-[#D6493C] text-sm font-medium py-2.5 rounded-xl border-0 shadow-none cursor-pointer"
                >
                  Void invoice
                </Button>
              )}

              <Button
                type="button"
                variant="outline"
                onClick={handleDownloadPdf}
                disabled={downloading}
                className="w-full bg-[#F4F4F2] hover:bg-[#EAEAE8] text-[#1A1A1E] text-sm font-medium py-2.5 rounded-xl border-0 shadow-none cursor-pointer disabled:opacity-60"
              >
                {downloading ? 'Preparing PDF…' : 'Download PDF'}
              </Button>
            </div>
          </div>
        </div>
      </Container>

      <ConfirmModal<IInvoice>
        open={confirmAction !== null}
        onCancel={() => setConfirmAction(null)}
        currentRecord={invoice}
        onConfirm={() => (confirmAction === 'paid' ? handleMarkAsPaid() : handleIssue())}
        title={confirmAction === 'paid' ? 'Mark this invoice as paid?' : 'Send this invoice to the customer?'}
        description={
          confirmAction === 'paid'
            ? `Confirm that ${invoice.number ?? 'this invoice'} (€${invoice.total.toFixed(2)}) has been paid. This records the payment and cannot be undone.`
            : `The customer gets ${invoice.number ?? 'this invoice'} (€${invoice.total.toFixed(2)}) by email and in their app.`
        }
        confirmText={confirmAction === 'paid' ? (isMarkingPaid ? 'Recording...' : 'Yes, mark as paid') : isIssuing ? 'Sending...' : 'Send invoice'}
        cancelText="Cancel"
        variant="info"
        loading={isMarkingPaid || isIssuing}
      />

      <ConfirmModal<IInvoice>
        open={voidOpen}
        onCancel={() => setVoidOpen(false)}
        currentRecord={invoice}
        onConfirm={handleVoid}
        title="Void this invoice?"
        description="The customer will no longer be able to pay it. This cannot be undone."
        confirmText={isVoiding ? 'Voiding...' : 'Void invoice'}
        variant="danger"
        iconPreset="cancel"
        loading={isVoiding}
        withReason
        reasonLabel="Reason (optional)"
        reasonRequired={false}
      />
    </div>
  );
}

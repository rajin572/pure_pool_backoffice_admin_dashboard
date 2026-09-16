import { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import EmergencyBanner from '@/Components/ui/CustomUi/EmergencyBanner';
import Tag from '@/Components/ui/CustomUi/ReuseTag';
import SpinLoader from '@/Components/ui/CustomUi/SpinLoader';
import Container from '@/Components/ui/CustomUi/Container';
import { Button } from '@/Components/ui/button';
import { ArrowLeft } from 'lucide-react';
import { getInvoiceById, DUMMY_INVOICES } from '@/Components/Invoices/data';
import { IInvoiceItem, IPaymentHistoryItem } from '@/types';
import { cn } from '@/lib/utils';
import { toast } from 'sonner';

// TODO: wire to RTK Query hooks once the endpoints exist:
/*
import {
  useGetInvoiceByIdQuery,
  useMarkInvoiceAsPaidMutation,
  useSendInvoiceReminderMutation,
} from '@/redux/features/invoices/invoicesApi';
import tryCatchWrapper from '@/utils/tryCatchWrapper';
*/

export default function InvoiceDetailView() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();

  // TODO: wire to useGetInvoiceByIdQuery once the endpoint exists:
  /*
  const { data, isFetching } = useGetInvoiceByIdQuery(id as string, {
    skip: !id,
    refetchOnMountOrArgChange: true,
  });
  const [markInvoiceAsPaid] = useMarkInvoiceAsPaidMutation();
  const [sendInvoiceReminder] = useSendInvoiceReminderMutation();
  const invoiceData = data?.data;
  */

  const isFetching = false;

  // Find invoice in dummy data matching id, or default to first invoice (INV-2026-340)
  const initialInvoice: IInvoiceItem =
    (id ? getInvoiceById(id) : null) || DUMMY_INVOICES[0];

  // Local interactive states for design-only preview
  const [invoice, setInvoice] = useState<IInvoiceItem>(initialInvoice);
  const isInitiallyPaid = initialInvoice.status === 'Paid';
  const [isMarkedAsPaid, setIsMarkedAsPaid] = useState(isInitiallyPaid);
  const [isReminderSent, setIsReminderSent] = useState(false);

  if (isFetching) {
    return (
      <div className="flex justify-center items-center py-20 min-h-[50vh]">
        <SpinLoader />
      </div>
    );
  }

  if (!invoice) {
    return (
      <div className="space-y-6">
        <EmergencyBanner viewHref="/admin/emergency/1" />
        <Container className="py-20 text-center">
          <p className="text-[#6B6D75] text-base mb-4">Invoice not found.</p>
          <button
            type="button"
            onClick={() => navigate('/admin/invoices')}
            className="text-[#1668D6] font-medium hover:underline cursor-pointer"
          >
            ← Back to Invoices
          </button>
        </Container>
      </div>
    );
  }

  const handleMarkAsPaid = async () => {
    // TODO: wire to useMarkInvoiceAsPaidMutation once the endpoint exists:
    /*
    const res = await tryCatchWrapper(
      markInvoiceAsPaid,
      { params: { id: invoice.id } },
      { toastLoadingMessage: 'Marking invoice as paid...' }
    );
    if (res?.success) {
      setIsMarkedAsPaid(true);
    }
    */

    setIsMarkedAsPaid(true);
    setInvoice((prev) => {
      const newHistoryItem: IPaymentHistoryItem = {
        id: `ph-${Date.now()}`,
        title: 'Payment received',
        date: new Date().toLocaleDateString('en-GB'),
        actor: 'Bank transfer',
        type: 'payment_received',
      };
      return {
        ...prev,
        paymentHistory: [...(prev.paymentHistory || []), newHistoryItem],
      };
    });
    toast.success('Invoice marked as paid');
  };

  const handleSendReminder = async () => {
    // TODO: wire to useSendInvoiceReminderMutation once the endpoint exists:
    /*
    const res = await tryCatchWrapper(
      sendInvoiceReminder,
      { body: { id: invoice.id } },
      { toastLoadingMessage: 'Sending reminder...' }
    );
    if (res?.success) {
      setIsReminderSent(true);
      setInvoice((prev) => {
        const newHistoryItem: IPaymentHistoryItem = {
          id: `ph-${Date.now()}`,
          title: 'Reminder sent',
          date: new Date().toLocaleDateString('en-GB'),
          actor: 'Office',
          type: 'reminder',
        };
        return {
          ...prev,
          paymentHistory: [...(prev.paymentHistory || []), newHistoryItem],
        };
      });
    }
    */

    setIsReminderSent(true);
    setInvoice((prev) => {
      const newHistoryItem: IPaymentHistoryItem = {
        id: `ph-${Date.now()}`,
        title: 'Reminder sent',
        date: new Date().toLocaleDateString('en-GB'),
        actor: 'Office',
        type: 'reminder',
      };
      return {
        ...prev,
        paymentHistory: [...(prev.paymentHistory || []), newHistoryItem],
      };
    });
    toast.success('Payment reminder sent to customer');
  };

  const handleDownloadPdf = () => {
    toast.info(`Downloading PDF for invoice ${invoice.invoiceNumber}...`);
  };

  const lineItems = invoice.lineItems || [];
  const paymentHistory = invoice.paymentHistory || [];

  return (
    <div className="space-y-6">
      {/* Top Emergency Banner */}
      <EmergencyBanner viewHref="/admin/emergency/1" />

      <Container className="py-8 space-y-6">
        {/* Breadcrumb Navigation matching Pure Pool Backoffice-1.png */}
        <div className="flex items-center gap-2 text-sm text-[#6B6D75]">
          <button
            type="button"
            onClick={() => navigate('/admin/invoices')}
            className="hover:text-[#1668D6] transition-colors flex items-center gap-1 cursor-pointer font-medium text-[#1668D6]"
          >
            <ArrowLeft className="size-4" /> Invoices
          </button>
          <span className="text-[#9A9CA3]">/</span>
          <span className="text-[#1A1A1E] font-medium">{invoice.invoiceNumber}</span>
        </div>

        {/* 2-Column Responsive Layout */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
          {/* Left Column: Invoice Details & Line Items (2/3 width) */}
          <div className="lg:col-span-2 bg-white rounded-2xl border border-[#E8E8E4] p-6 shadow-xs space-y-6">
            {/* Header: Title + Status Badge + Subtitle */}
            <div>
              <div className="flex items-center justify-between gap-4">
                <h1 className="text-2xl font-bold text-[#1A1A1E] tracking-tight">
                  {invoice.invoiceNumber}
                </h1>
                {invoice.status === 'Overdue' && (
                  <Tag className="bg-[#FDECEC] text-[#D6493C] font-medium text-xs rounded-full px-3 py-1 border-0">
                    Overdue
                  </Tag>
                )}
                {invoice.status === 'Waiting' && (
                  <Tag className="bg-[#FEF6EE] text-[#B54708] font-medium text-xs rounded-full px-3 py-1 border-0">
                    Waiting
                  </Tag>
                )}
                {invoice.status === 'Paid' && (
                  <Tag className="bg-[#EDFDF5] text-[#027A48] font-medium text-xs rounded-full px-3 py-1 border-0">
                    Paid
                  </Tag>
                )}
              </div>
              <p className="text-sm text-[#6B6D75] mt-1">
                {invoice.customer} · {invoice.whatFor}
              </p>
            </div>

            {/* 4 Key Metrics Row */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 py-4 border-t border-b border-[#E8E8E4]">
              <div>
                <p className="text-xs font-normal text-[#6B6D75]">Sent</p>
                <p className="text-base font-bold text-[#1A1A1E] mt-1">{invoice.sentDate}</p>
              </div>
              <div>
                <p className="text-xs font-normal text-[#6B6D75]">Due</p>
                <p className="text-base font-bold text-[#1A1A1E] mt-1">{invoice.dueDate}</p>
              </div>
              <div>
                <p className="text-xs font-normal text-[#6B6D75]">Amount</p>
                <p className="text-base font-bold text-[#1A1A1E] mt-1">{invoice.amount}</p>
              </div>
              <div>
                <p className="text-xs font-normal text-[#6B6D75]">Days late</p>
                <p
                  className={cn(
                    'text-base font-bold mt-1',
                    invoice.status === 'Overdue' ? 'text-[#D6493C]' : 'text-[#1A1A1E]'
                  )}
                >
                  {invoice.daysLate}
                </p>
              </div>
            </div>

            {/* Line Items Table */}
            <div className="overflow-x-auto">
              <div className="min-w-[480px] sm:min-w-full">
                <div className="grid grid-cols-12 text-xs font-semibold text-[#6B6D75] uppercase tracking-wider py-3 border-b border-[#E8E8E4]">
                  <div className="col-span-6 sm:col-span-6">DESCRIPTION</div>
                  <div className="col-span-2 sm:col-span-2 text-left">QTY</div>
                  <div className="col-span-2 sm:col-span-2 text-left">UNIT PRICE</div>
                  <div className="col-span-2 sm:col-span-2 text-right">TOTAL</div>
                </div>

                <div className="divide-y divide-[#F2F2F0]">
                  {lineItems.length > 0 ? (
                    lineItems.map((item) => (
                      <div
                        key={item.id}
                        className="grid grid-cols-12 text-sm py-4 items-center"
                      >
                        <div className="col-span-6 sm:col-span-6 font-normal text-[#1A1A1E]">
                          {item.description}
                        </div>
                        <div className="col-span-2 sm:col-span-2 text-left text-[#6B6D75]">
                          {item.quantity}
                        </div>
                        <div className="col-span-2 sm:col-span-2 text-left text-[#6B6D75]">
                          {item.unitPrice}
                        </div>
                        <div className="col-span-2 sm:col-span-2 text-right font-semibold text-[#1A1A1E]">
                          {item.total}
                        </div>
                      </div>
                    ))
                  ) : (
                    <div className="py-6 text-center text-xs text-[#6B6D75]">
                      No line items specified for this invoice.
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* Notes Section (if available) */}
            {invoice.notes && (
              <div className="pt-4 border-t border-[#E8E8E4]">
                <p className="text-xs font-semibold text-[#6B6D75] uppercase tracking-wider mb-1">
                  Notes
                </p>
                <p className="text-xs text-[#1A1A1E] leading-relaxed">{invoice.notes}</p>
              </div>
            )}
          </div>

          {/* Right Column: Payment History & Actions (1/3 width) */}
          <div className="lg:col-span-1 space-y-4">
            {/* Payment History Card */}
            <div className="bg-white rounded-2xl border border-[#E8E8E4] p-6 shadow-xs">
              <h3 className="text-sm font-bold text-[#1A1A1E] mb-5">Payment history</h3>

              <div className="space-y-5">
                {paymentHistory.map((item) => {
                  const isPayment = item.type === 'payment_received';
                  return (
                    <div key={item.id} className="flex items-start gap-3">
                      <span
                        className={cn(
                          'size-2 rounded-full mt-1.5 shrink-0',
                          isPayment ? 'bg-[#12B76A]' : 'bg-[#D1D5DB]'
                        )}
                      />
                      <div>
                        <p className="text-sm font-normal text-[#1A1A1E] leading-tight">
                          {item.title}
                        </p>
                        <p className="text-xs text-[#6B6D75] mt-0.5">
                          {item.date} · {item.actor}
                        </p>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Action Buttons Stack matching designs */}
            <div className="space-y-2.5">
              {!isInitiallyPaid && (
                <>
                  {isMarkedAsPaid ? (
                    <div className="w-full py-2.5 px-4 rounded-xl bg-[#EDFDF5] text-[#027A48] text-sm font-medium text-center flex items-center justify-center cursor-default">
                      Marked as paid
                    </div>
                  ) : (
                    <Button
                      type="button"
                      onClick={handleMarkAsPaid}
                      className="w-full bg-[#1668D6] hover:bg-[#1255B0] text-white text-sm font-medium py-2.5 rounded-xl shadow-xs cursor-pointer"
                    >
                      Mark as paid
                    </Button>
                  )}

                  {isReminderSent ? (
                    <div className="w-full py-2.5 px-4 rounded-xl bg-[#EEF4FD] text-[#1668D6] text-sm font-medium text-center flex items-center justify-center cursor-default">
                      Reminder sent
                    </div>
                  ) : (
                    <Button
                      type="button"
                      variant="outline"
                      onClick={handleSendReminder}
                      className="w-full bg-[#F4F4F2] hover:bg-[#EAEAE8] text-[#1A1A1E] text-sm font-medium py-2.5 rounded-xl border-0 shadow-none cursor-pointer"
                    >
                      Send reminder
                    </Button>
                  )}
                </>
              )}

              {/* Download PDF Button - Always present, only button on Paid */}
              <Button
                type="button"
                variant="outline"
                onClick={handleDownloadPdf}
                className="w-full bg-[#F4F4F2] hover:bg-[#EAEAE8] text-[#1A1A1E] text-sm font-medium py-2.5 rounded-xl border-0 shadow-none cursor-pointer"
              >
                Download PDF
              </Button>
            </div>
          </div>
        </div>
      </Container>
    </div>
  );
}

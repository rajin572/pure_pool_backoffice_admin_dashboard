import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import PageWraper from '@/Components/ui/CustomUi/PageWraper';
import ReusableTable, { Column } from '@/Components/ui/CustomUi/ReuseableTable';
import SpinLoader from '@/Components/ui/CustomUi/SpinLoader';
import Tag from '@/Components/ui/CustomUi/ReuseTag';
import { Button } from '@/Components/ui/button';
import { Eye } from 'lucide-react';
import { IInvoice } from '@/types';
import { useGetInvoicesQuery, useGetInvoiceSummaryQuery } from '@/redux/features/invoices/invoicesApi';
import CreateInvoiceModal from '@/Components/Invoices/CreateInvoiceModal';
import { cn } from '@/lib/utils';
import { invoiceWhatFor, invoicePaymentLabel } from '@/utils/invoiceLabels';
import DraggableTabsWrap from '@/Components/ui/CustomUi/DraggableTabsWrap';

type TabFilter = 'All' | 'Draft' | 'Paid' | 'Waiting' | 'Overdue';
const TAB_PARAM: Record<TabFilter, 'paid' | 'waiting' | 'overdue' | undefined> = {
  All: undefined,
  Draft: undefined,
  Paid: 'paid',
  Waiting: 'waiting',
  Overdue: 'overdue',
};

const nameOf = (v: { name: string } | string | null) => (v && typeof v === 'object' ? v.name : v || '—');
const money = (n: number, currency = 'EUR') =>
  new Intl.NumberFormat('en-IE', { style: 'currency', currency }).format(n || 0);

export default function InvoicesPage() {
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState<TabFilter>('All');
  const [currentPage, setCurrentPage] = useState(1);
  const [createModalOpen, setCreateModalOpen] = useState(false);
  const limit = 10;

  const { data, isFetching, isError, error } = useGetInvoicesQuery(
    activeTab === 'Draft'
      ? { page: currentPage, limit, status: 'DRAFT' }
      : { page: currentPage, limit, tab: TAB_PARAM[activeTab] },
    { refetchOnMountOrArgChange: true }
  );
  // The list counts have no draft figure, so the Draft tab reads the total of a one-row draft query.
  const { data: draftData } = useGetInvoicesQuery({ page: 1, limit: 1, status: 'DRAFT' }, { refetchOnMountOrArgChange: true });
  const { data: summaryData } = useGetInvoiceSummaryQuery();
  const summary = summaryData?.data;

  const items = data?.data ?? [];
  const total = data?.meta?.total ?? 0;
  const counts = data?.meta?.counts;

  const tabs: { label: TabFilter; count: number }[] = [
    { label: 'All', count: counts?.all ?? 0 },
    { label: 'Draft', count: draftData?.meta?.total ?? 0 },
    { label: 'Paid', count: counts?.paid ?? 0 },
    { label: 'Waiting', count: counts?.waiting ?? 0 },
    { label: 'Overdue', count: counts?.overdue ?? 0 },
  ];

  const columns: Column<IInvoice>[] = [
    {
      header: 'NUMBER',
      accessorKey: 'number',
      headerClassName: '!text-xs !font-medium !text-[#6B6D75] !bg-white py-3.5 pl-6',
      cellClassName: 'pl-6 py-4',
      render: (val) => <span className="font-semibold text-xs text-[#1A1A1E]">{String(val)}</span>,
    },
    {
      header: 'CUSTOMER',
      accessorKey: 'customerId',
      headerClassName: '!text-xs !font-medium !text-[#6B6D75] !bg-white py-3.5',
      cellClassName: 'py-4 text-xs text-[#1A1A1E]',
      render: (val) => <span>{nameOf(val as { name: string } | string | null)}</span>,
    },
    {
      header: 'WHAT FOR',
      accessorKey: 'whatFor',
      headerClassName: '!text-xs !font-medium !text-[#6B6D75] !bg-white py-3.5',
      cellClassName: 'py-4 text-xs text-[#6B6D75]',
      render: (_, row) => (
        <span>
          {invoiceWhatFor(row)}
          {row.instalmentNumber ? <span className="block text-[11px] text-[#8E8F96]">{invoicePaymentLabel(row)}</span> : null}
        </span>
      ),
    },
    {
      header: 'SENT',
      accessorKey: 'issuedAt',
      headerClassName: '!text-xs !font-medium !text-[#6B6D75] !bg-white py-3.5',
      cellClassName: 'py-4 text-xs text-[#6B6D75]',
      render: (val) => <span>{val ? new Date(val as string).toLocaleDateString() : '—'}</span>,
    },
    {
      header: 'DUE',
      accessorKey: 'dueAt',
      headerClassName: '!text-xs !font-medium !text-[#6B6D75] !bg-white py-3.5',
      cellClassName: 'py-4 text-xs',
      render: (val, row) => (
        <span className={cn('text-xs font-normal', row.displayStatus === 'OVERDUE' ? 'text-[#D6493C]' : 'text-[#6B6D75]')}>
          {val ? new Date(val as string).toLocaleDateString() : '—'}
        </span>
      ),
    },
    {
      header: 'AMOUNT',
      accessorKey: 'total',
      headerClassName: '!text-xs !font-medium !text-[#6B6D75] !bg-white py-3.5',
      cellClassName: 'py-4 text-xs font-medium text-[#1A1A1E]',
      render: (val, row) => <span>{money(val as number, row.currency)}</span>,
    },
    {
      header: 'DAYS LATE',
      accessorKey: 'daysLate',
      headerClassName: '!text-xs !font-medium !text-[#6B6D75] !bg-white py-3.5',
      cellClassName: 'py-4 text-xs',
      render: (val, row) => (
        <span className={cn('text-xs', row.displayStatus === 'OVERDUE' ? 'text-[#D6493C]' : 'text-[#6B6D75]')}>
          {row.displayStatus === 'OVERDUE' ? val : '—'}
        </span>
      ),
    },
    {
      header: 'STATUS',
      accessorKey: 'displayStatus',
      headerClassName: '!text-xs !font-medium !text-[#6B6D75] !bg-white py-3.5',
      cellClassName: 'py-4 text-xs',
      render: (val) => {
        const map: Record<string, string> = {
          OVERDUE: 'bg-[#FDECEC] text-[#D6493C]',
          WAITING: 'bg-[#FEF6EE] text-[#B54708]',
          PAID: 'bg-[#EDFDF5] text-[#027A48]',
          DRAFT: 'bg-[#F2F4F7] text-[#344054]',
          VOID: 'bg-[#F2F4F7] text-[#6B6D75]',
        };
        return (
          <Tag className={cn('font-medium text-xs rounded-full px-2.5 py-0.5 border-0', map[val as string] || map.DRAFT)}>
            {String(val)}
          </Tag>
        );
      },
    },
    {
      header: '',
      accessorKey: '_id',
      headerClassName: '!bg-white py-3.5 pr-6',
      cellClassName: 'py-4 pr-6 text-right',
      render: (_, row) => (
        <div className="flex items-center justify-end">
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              navigate(`/admin/invoices/${row._id}`);
            }}
            className="text-[#9A9CA3] hover:text-[#1668D6] p-1.5 rounded-md hover:bg-gray-100 transition-colors cursor-pointer"
            title="View Invoice Details"
          >
            <Eye className="size-4" />
          </button>
        </div>
      ),
    },
  ];

  return (
    <>

      <PageWraper
        title="Invoices"
        description="Money owed and money received"
        actions={
          <Button
            type="button"
            onClick={() => setCreateModalOpen(true)}
            className="px-5 py-2.5 text-sm font-medium bg-[#1668D6] hover:bg-[#1255B0] text-white rounded-xl shadow-xs cursor-pointer"
          >
            New invoice
          </Button>
        }
      >
        <div className="space-y-6">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 bg-white rounded-2xl border border-[#E8E8E4] divide-y sm:divide-y-0 sm:divide-x divide-[#E8E8E4] p-6 shadow-xs">
            <div className="px-4 py-2 sm:px-6">
              <p className="text-xs font-semibold text-[#6B6D75] uppercase tracking-wider">TOTAL OWED</p>
              <p className="text-3xl font-bold text-[#1A1A1E] mt-2">{summary ? money(summary.totalOwed, summary.currency) : '—'}</p>
            </div>
            <div className="px-4 py-2 sm:px-6">
              <p className="text-xs font-semibold text-[#6B6D75] uppercase tracking-wider">OWED OVER 30 DAYS</p>
              <p className="text-3xl font-bold text-[#1A1A1E] mt-2">{summary ? money(summary.owedOver30Days, summary.currency) : '—'}</p>
            </div>
            <div className="px-4 py-2 sm:px-6">
              <p className="text-xs font-semibold text-[#6B6D75] uppercase tracking-wider">COLLECTED THIS MONTH</p>
              <p className="text-3xl font-bold text-[#1A1A1E] mt-2">{summary ? money(summary.collectedThisMonth, summary.currency) : '—'}</p>
            </div>
            <div className="px-4 py-2 sm:px-6">
              <p className="text-xs font-semibold text-[#6B6D75] uppercase tracking-wider">PAYMENT RATE</p>
              <p className="text-3xl font-bold text-[#1A1A1E] mt-2">
                {summary?.paymentRatePercent != null ? `${summary.paymentRatePercent}%` : '—'}
              </p>
              {/* Share of invoices past their due date that were paid on time; empty until one falls due. */}
              <p className="text-xs text-[#9A9CA3] mt-1">
                {summary?.paymentRatePercent != null ? 'Paid on time, of invoices past due' : 'No invoice is past its due date yet'}
              </p>
            </div>
          </div>

          <DraggableTabsWrap className="gap-8 border-b border-[#E8E8E4]">
            {tabs.map((t) => {
              const isActive = activeTab === t.label;
              return (
                <button
                  key={t.label}
                  type="button"
                  onClick={() => {
                    setActiveTab(t.label);
                    setCurrentPage(1);
                  }}
                  className={`relative pb-3 text-sm font-medium transition-colors flex items-center gap-2 cursor-pointer shrink-0 whitespace-nowrap ${isActive ? 'text-[#1668D6] font-semibold' : 'text-[#6B6D75] hover:text-[#16171A]'
                    }`}
                >
                  <span>{t.label}</span>
                  <span
                    className={`text-xs px-2 py-0.5 rounded-full transition-colors ${isActive ? 'bg-[#EEF4FD] text-[#1668D6] font-semibold' : 'bg-[#F4F4F2] text-[#9A9CA3] font-normal'
                      }`}
                  >
                    {t.count}
                  </span>
                  {isActive && <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-[#1668D6] rounded-full" />}
                </button>
              );
            })}
          </DraggableTabsWrap>

          {isFetching ? (
            <div className="flex justify-center items-center py-20">
              <SpinLoader />
            </div>
          ) : isError ? (
            <div className="py-20 text-center text-sm text-[#D6493C]">
              {(error as { data?: { error?: { message?: string } } })?.data?.error?.message || 'Could not load invoices.'}
            </div>
          ) : items.length === 0 ? (
            <div className="py-20 text-center text-sm text-[#6B6D75]">No invoices here yet.</div>
          ) : (
            <div className="bg-white rounded-2xl border border-[#E8E8E4] overflow-hidden shadow-xs">
              <ReusableTable
                data={items}
                columns={columns}
                scroll={false}
                headerClassName="!bg-white border-b border-[#E8E8E4]"
                onRowClick={(row) => navigate(`/admin/invoices/${row._id}`)}
                rowClassName={(row) =>
                  cn('cursor-pointer hover:bg-gray-50/70 transition-colors', row.displayStatus === 'OVERDUE' && 'border-l-[3px] border-l-[#D6493C]')
                }
                pagination={total > limit}
                currentPage={currentPage}
                setCurrentPage={setCurrentPage}
                limit={limit}
                total={total}
              />
            </div>
          )}
        </div>
      </PageWraper>

      <CreateInvoiceModal open={createModalOpen} onClose={() => setCreateModalOpen(false)} />
    </>
  );
}

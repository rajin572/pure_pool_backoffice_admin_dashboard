import { useState, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import PageWraper from '@/Components/ui/CustomUi/PageWraper';
import ReuseSearchInput from '@/Components/ui/CustomUi/ReuseForm/ReuseSearchInput';
import ReusableTable, { Column } from '@/Components/ui/CustomUi/ReuseableTable';
import EmergencyBanner from '@/Components/ui/CustomUi/EmergencyBanner';
import SpinLoader from '@/Components/ui/CustomUi/SpinLoader';
import Tag from '@/Components/ui/CustomUi/ReuseTag';
import { Button } from '@/Components/ui/button';
import { Eye } from 'lucide-react';
import { IInvoiceItem, InvoiceStatus } from '@/types';
import { DUMMY_INVOICES, DUMMY_INVOICE_STATS } from '@/Components/Invoices/data';
import CreateInvoiceModal from '@/Components/Invoices/CreateInvoiceModal';
import { cn } from '@/lib/utils';
import DraggableTabsWrap from '@/Components/ui/CustomUi/DraggableTabsWrap';

// TODO: wire to useGetInvoicesQuery once the endpoint exists.
/*
import { useGetInvoicesQuery } from '@/redux/features/invoices/invoicesApi';
import tryCatchWrapper from '@/utils/tryCatchWrapper';
*/

type TabFilter = 'All' | InvoiceStatus;

export default function InvoicesPage() {
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState<TabFilter>('All');
  const [_search, setSearch] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const limit = 10;

  // Modal states
  const [createModalOpen, setCreateModalOpen] = useState(false);

  // TODO: wire to useGetInvoicesQuery once the endpoint exists.
  /*
  const { data, isFetching } = useGetInvoicesQuery({
    page: currentPage,
    limit,
    status: activeTab === 'All' ? undefined : activeTab,
    searchTerm: _search.length > 0 ? _search : undefined,
    searchParams: _search.length > 0 ? _search : undefined,
  }, { refetchOnMountOrArgChange: true });
  const invoiceList = data?.data?.data ?? [];
  const total = data?.data?.meta?.total ?? 0;
  const stats = data?.data?.stats ?? DUMMY_INVOICE_STATS;
  */

  const isFetching = false;
  const allInvoices = DUMMY_INVOICES;
  const stats = DUMMY_INVOICE_STATS;

  // In design-only mode, filter items according to active tab
  const items = useMemo(() => {
    if (activeTab === 'All') return allInvoices;
    return allInvoices.filter((item) => item.status === activeTab);
  }, [allInvoices, activeTab]);

  const total = items.length;

  // Tab counts
  const allCount = allInvoices.length;
  const paidCount = allInvoices.filter((inv) => inv.status === 'Paid').length;
  const waitingCount = allInvoices.filter((inv) => inv.status === 'Waiting').length;
  const overdueCount = allInvoices.filter((inv) => inv.status === 'Overdue').length;

  const tabs: { label: TabFilter; count: number }[] = [
    { label: 'All', count: allCount },
    { label: 'Paid', count: paidCount },
    { label: 'Waiting', count: waitingCount },
    { label: 'Overdue', count: overdueCount },
  ];

  const columns: Column<IInvoiceItem>[] = [
    {
      header: 'NUMBER',
      accessorKey: 'invoiceNumber',
      headerClassName: '!text-xs !font-medium !text-[#6B6D75] !bg-white py-3.5 pl-6',
      cellClassName: 'pl-6 py-4',
      render: (val, row) => (
        <span className="font-semibold text-xs text-[#1A1A1E]">{row.invoiceNumber || val}</span>
      ),
    },
    {
      header: 'CUSTOMER',
      accessorKey: 'customer',
      headerClassName: '!text-xs !font-medium !text-[#6B6D75] !bg-white py-3.5',
      cellClassName: 'py-4 text-xs text-[#1A1A1E]',
      render: (val) => <span>{val}</span>,
    },
    {
      header: 'WHAT FOR',
      accessorKey: 'whatFor',
      headerClassName: '!text-xs !font-medium !text-[#6B6D75] !bg-white py-3.5',
      cellClassName: 'py-4 text-xs text-[#6B6D75]',
      render: (val) => <span>{val}</span>,
    },
    {
      header: 'SENT',
      accessorKey: 'sentDate',
      headerClassName: '!text-xs !font-medium !text-[#6B6D75] !bg-white py-3.5',
      cellClassName: 'py-4 text-xs text-[#6B6D75]',
      render: (val) => <span>{val}</span>,
    },
    {
      header: 'DUE',
      accessorKey: 'dueDate',
      headerClassName: '!text-xs !font-medium !text-[#6B6D75] !bg-white py-3.5',
      cellClassName: 'py-4 text-xs',
      render: (val, row) => (
        <span
          className={cn(
            'text-xs font-normal',
            row.status === 'Overdue' ? 'text-[#D6493C]' : 'text-[#6B6D75]'
          )}
        >
          {val}
        </span>
      ),
    },
    {
      header: 'AMOUNT',
      accessorKey: 'amount',
      headerClassName: '!text-xs !font-medium !text-[#6B6D75] !bg-white py-3.5',
      cellClassName: 'py-4 text-xs font-medium text-[#1A1A1E]',
      render: (val) => <span>{val}</span>,
    },
    {
      header: 'DAYS LATE',
      accessorKey: 'daysLate',
      headerClassName: '!text-xs !font-medium !text-[#6B6D75] !bg-white py-3.5',
      cellClassName: 'py-4 text-xs',
      render: (val, row) => (
        <span
          className={cn(
            'text-xs',
            row.status === 'Overdue' ? 'text-[#D6493C]' : 'text-[#6B6D75]'
          )}
        >
          {val}
        </span>
      ),
    },
    {
      header: 'STATUS',
      accessorKey: 'status',
      headerClassName: '!text-xs !font-medium !text-[#6B6D75] !bg-white py-3.5',
      cellClassName: 'py-4 text-xs',
      render: (val) => {
        if (val === 'Overdue') {
          return (
            <Tag className="bg-[#FDECEC] text-[#D6493C] font-medium text-xs rounded-full px-2.5 py-0.5 border-0">
              Overdue
            </Tag>
          );
        }
        if (val === 'Waiting') {
          return (
            <Tag className="bg-[#FEF6EE] text-[#B54708] font-medium text-xs rounded-full px-2.5 py-0.5 border-0">
              Waiting
            </Tag>
          );
        }
        return (
          <Tag className="bg-[#EDFDF5] text-[#027A48] font-medium text-xs rounded-full px-2.5 py-0.5 border-0">
            Paid
          </Tag>
        );
      },
    },
    {
      header: '',
      accessorKey: 'id',
      headerClassName: '!bg-white py-3.5 pr-6',
      cellClassName: 'py-4 pr-6 text-right',
      render: (_, row) => (
        <div className="flex items-center justify-end">
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              navigate(`/admin/invoices/${row.id}`);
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
      {/* Top Emergency Banner matching design */}
      <EmergencyBanner viewHref="/admin/emergency/1" />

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
          {/* 4-Metric Summary Box matching Pure Pool Backoffice.png */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 bg-white rounded-2xl border border-[#E8E8E4] divide-y sm:divide-y-0 sm:divide-x divide-[#E8E8E4] p-6 shadow-xs">
            <div className="px-4 py-2 sm:px-6">
              <p className="text-xs font-semibold text-[#6B6D75] uppercase tracking-wider">
                TOTAL OWED
              </p>
              <p className="text-3xl font-bold text-[#1A1A1E] mt-2">{stats.totalOwed}</p>
            </div>
            <div className="px-4 py-2 sm:px-6">
              <p className="text-xs font-semibold text-[#6B6D75] uppercase tracking-wider">
                OWED OVER 30 DAYS
              </p>
              <p className="text-3xl font-bold text-[#1A1A1E] mt-2">{stats.owedOver30Days}</p>
            </div>
            <div className="px-4 py-2 sm:px-6">
              <p className="text-xs font-semibold text-[#6B6D75] uppercase tracking-wider">
                COLLECTED THIS MONTH
              </p>
              <p className="text-3xl font-bold text-[#1A1A1E] mt-2">{stats.collectedThisMonth}</p>
            </div>
            <div className="px-4 py-2 sm:px-6">
              <p className="text-xs font-semibold text-[#6B6D75] uppercase tracking-wider">
                PAYMENT RATE
              </p>
              <p className="text-3xl font-bold text-[#1A1A1E] mt-2">{stats.paymentRate}</p>
            </div>
          </div>

          {/* Status Tabs matching Pure Pool Backoffice.png */}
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
                    className={`text-xs px-2 py-0.5 rounded-full transition-colors ${isActive
                      ? 'bg-[#EEF4FD] text-[#1668D6] font-semibold'
                      : 'bg-[#F4F4F2] text-[#9A9CA3] font-normal'
                      }`}
                  >
                    {t.count}
                  </span>
                  {isActive && (
                    <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-[#1668D6] rounded-full" />
                  )}
                </button>
              );
            })}
          </DraggableTabsWrap>

          {/* Search Bar */}
          <div className="max-w-md">
            <ReuseSearchInput
              placeholder="Search invoices..."
              setSearch={setSearch}
              setPage={setCurrentPage}
            />
          </div>

          {/* Invoices Table */}
          {isFetching ? (
            <div className="flex justify-center items-center py-20">
              <SpinLoader />
            </div>
          ) : (
            <div className="bg-white rounded-2xl border border-[#E8E8E4] overflow-hidden shadow-xs">
              <ReusableTable
                data={items}
                columns={columns}
                scroll={false}
                headerClassName="!bg-white border-b border-[#E8E8E4]"
                onRowClick={(row) => navigate(`/admin/invoices/${row.id}`)}
                rowClassName={(row) =>
                  cn(
                    'cursor-pointer hover:bg-gray-50/70 transition-colors',
                    row.status === 'Overdue' && 'border-l-[3px] border-l-[#D6493C]'
                  )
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

      {/* Modal for creating new invoice */}
      <CreateInvoiceModal
        open={createModalOpen}
        onClose={() => setCreateModalOpen(false)}
      />
    </>
  );
}

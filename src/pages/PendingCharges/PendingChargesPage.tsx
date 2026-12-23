import { useState } from 'react';
import PageWraper from '@/Components/ui/CustomUi/PageWraper';
import ReusableTable, { Column } from '@/Components/ui/CustomUi/ReuseableTable';
import SpinLoader from '@/Components/ui/CustomUi/SpinLoader';
import Tag from '@/Components/ui/CustomUi/ReuseTag';
import DraggableTabsWrap from '@/Components/ui/CustomUi/DraggableTabsWrap';
import { cn } from '@/lib/utils';
import { IPendingCharge, PendingChargeStatus } from '@/types';
import { useGetPendingChargesQuery, useInvoicePendingChargeMutation } from '@/redux/features/pendingCharges/pendingChargesApi';
import ReviewPendingChargeModal, { CHARGE_KIND_LABEL } from '@/Components/PendingCharges/ReviewPendingChargeModal';
import AddChargeModal from '@/Components/PendingCharges/AddChargeModal';
import { Button } from '@/Components/ui/button';
import tryCatchWrapper from '@/utils/tryCatchWrapper';

const TABS: { key: PendingChargeStatus; label: string }[] = [
  { key: 'PENDING_REVIEW', label: 'Needs review' },
  { key: 'APPROVED_FOR_QUOTE', label: 'Approved' },
  { key: 'INVOICED', label: 'Invoiced' },
  { key: 'WAIVED', label: 'Waived' },
];

const STATUS_STYLE: Record<string, string> = {
  PENDING_REVIEW: 'bg-[#FFF4E5] text-[#B54708]',
  APPROVED_FOR_QUOTE: 'bg-[#EEF4FD] text-[#1668D6]',
  WAIVED: 'bg-[#F2F4F7] text-[#344054]',
  QUOTED: 'bg-[#EEF4FD] text-[#1668D6]',
  INVOICED: 'bg-[#E8F8F0] text-[#0F9F6E]',
};

const money = (n?: number) => (n != null ? new Intl.NumberFormat('en-IE', { style: 'currency', currency: 'EUR' }).format(n) : '—');

export default function PendingChargesPage() {
  const [tab, setTab] = useState<PendingChargeStatus>('PENDING_REVIEW');
  const [selected, setSelected] = useState<IPendingCharge | null>(null);
  const [adding, setAdding] = useState(false);
  const [invoiceCharge, { isLoading: isInvoicing }] = useInvoicePendingChargeMutation();

  const { data, isFetching, isError, error } = useGetPendingChargesQuery({ status: tab }, { refetchOnMountOrArgChange: true });
  const items = data?.data ?? [];

  const handleIssueInvoice = async (charge: IPendingCharge) => {
    await tryCatchWrapper(
      invoiceCharge,
      { params: { id: charge._id }, body: {} },
      { toastLoadingMessage: 'Issuing invoice...', toastSuccessMessage: 'Invoice issued' }
    );
  };

  const columns: Column<IPendingCharge>[] = [
    {
      header: 'Pool',
      accessorKey: 'poolId',
      headerClassName: '!text-xs !font-medium !text-[#6B6D75] !bg-white py-3.5 pl-6',
      cellClassName: 'pl-6 py-4',
      render: (_, row) => (
        <div>
          <span className="font-semibold text-xs text-[#1A1A1E] block">{row.poolId && typeof row.poolId === 'object' ? row.poolId.name : '—'}</span>
          <span className="text-[11px] text-[#8C8E96]">{row.poolId && typeof row.poolId === 'object' ? row.poolId.customerId?.name : ''}</span>
        </div>
      ),
    },
    {
      header: 'Kind',
      accessorKey: 'kind',
      headerClassName: '!text-xs !font-medium !text-[#6B6D75] !bg-white py-3.5',
      cellClassName: 'py-4 text-xs text-[#6B6D75]',
      render: (val) => <span>{CHARGE_KIND_LABEL[val as string] ?? String(val).replace('_', ' ')}</span>,
    },
    {
      header: 'What for',
      accessorKey: 'reason',
      headerClassName: '!text-xs !font-medium !text-[#6B6D75] !bg-white py-3.5',
      cellClassName: 'py-4 text-xs text-[#6B6D75] max-w-[260px]',
      render: (_, row) => (
        <div>
          <span className="line-clamp-2">{row.description || row.reason || '—'}</span>
          {row.requestId && typeof row.requestId === 'object' && (
            <span className="text-[11px] text-[#1668D6]">{row.requestId.number || 'Service request'}</span>
          )}
        </div>
      ),
    },
    {
      header: 'Amount',
      accessorKey: 'amount',
      headerClassName: '!text-xs !font-medium !text-[#6B6D75] !bg-white py-3.5',
      cellClassName: 'py-4 text-xs font-medium text-[#1A1A1E]',
      render: (val) => <span>{money(val as number | undefined)}</span>,
    },
    {
      header: 'Created',
      accessorKey: 'createdAt',
      headerClassName: '!text-xs !font-medium !text-[#6B6D75] !bg-white py-3.5',
      cellClassName: 'py-4 text-xs text-[#6B6D75]',
      render: (val) => <span>{new Date(val as string).toLocaleDateString()}</span>,
    },
    {
      header: 'Status',
      accessorKey: 'status',
      headerClassName: '!text-xs !font-medium !text-[#6B6D75] !bg-white py-3.5',
      cellClassName: 'py-4 text-xs',
      render: (val) => (
        <Tag className={cn('font-medium text-xs rounded-full px-2.5 py-0.5 border-0', STATUS_STYLE[val as string] || STATUS_STYLE.PENDING_REVIEW)}>
          {String(val).replace(/_/g, ' ')}
        </Tag>
      ),
    },
    {
      header: '',
      accessorKey: '_id',
      headerClassName: '!bg-white py-3.5 pr-6',
      cellClassName: 'py-4 pr-6 text-right',
      render: (_, row) => {
        if (row.status === 'PENDING_REVIEW') {
          return (
            <button
              type="button"
              onClick={() => setSelected(row)}
              className="bg-[#1668D6] hover:bg-[#1357b3] text-white text-xs font-medium px-4 py-1.5 rounded-lg transition-colors cursor-pointer shadow-xs"
            >
              Review
            </button>
          );
        }
        if (row.status === 'APPROVED_FOR_QUOTE' && !row.invoiceId) {
          return (
            <button
              type="button"
              disabled={isInvoicing}
              onClick={() => handleIssueInvoice(row)}
              className="bg-[#F4F4F2] hover:bg-[#EAEAE8] text-[#1A1A1E] text-xs font-medium px-4 py-1.5 rounded-lg transition-colors cursor-pointer"
            >
              Issue invoice
            </button>
          );
        }
        return null;
      },
    },
  ];

  return (
    <div className="space-y-6">

      <PageWraper
        title="Pending charges"
        description={<span className="text-[#6B6D75]">Extra services, extra visits and chemical excess the customer may be billed for</span>}
        actions={<Button onClick={() => setAdding(true)}>Add charge</Button>}
      >
        <div className="space-y-4">
          <DraggableTabsWrap className="gap-6 border-b border-[#E8E8E4]">
            {TABS.map((t) => (
              <button
                key={t.key}
                type="button"
                onClick={() => setTab(t.key)}
                className={cn(
                  'pb-3 text-sm font-medium transition-colors relative cursor-pointer shrink-0 whitespace-nowrap',
                  tab === t.key ? 'text-[#1668D6] font-semibold' : 'text-[#6B6D75] hover:text-[#1A1A1E]'
                )}
              >
                {t.label}
                {tab === t.key && <span className="absolute bottom-0 left-0 right-0 h-0.5 bg-[#1668D6] rounded-full" />}
              </button>
            ))}
          </DraggableTabsWrap>

          {isFetching ? (
            <div className="py-20 flex justify-center">
              <SpinLoader />
            </div>
          ) : isError ? (
            <div className="py-20 text-center text-sm text-[#D6493C]">
              {(error as { data?: { error?: { message?: string } } })?.data?.error?.message || 'Could not load pending charges.'}
            </div>
          ) : items.length === 0 ? (
            <div className="py-20 text-center text-sm text-[#6B6D75]">Nothing here.</div>
          ) : (
            <div className="bg-white rounded-xl border border-[#E2E4E9] overflow-hidden shadow-xs">
              <ReusableTable data={items} columns={columns} scroll={false} pagination={false} />
            </div>
          )}
        </div>
      </PageWraper>

      <ReviewPendingChargeModal charge={selected} onClose={() => setSelected(null)} />
      {adding && <AddChargeModal onClose={() => setAdding(false)} />}
    </div>
  );
}

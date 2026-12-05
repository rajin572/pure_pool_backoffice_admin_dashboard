import { useState } from 'react';
import PageWraper from '@/Components/ui/CustomUi/PageWraper';
import ReusableTable, { Column } from '@/Components/ui/CustomUi/ReuseableTable';
import SpinLoader from '@/Components/ui/CustomUi/SpinLoader';
import Tag from '@/Components/ui/CustomUi/ReuseTag';
import DraggableTabsWrap from '@/Components/ui/CustomUi/DraggableTabsWrap';
import { cn } from '@/lib/utils';
import { IPoolCorrection } from '@/types';
import { useGetPoolCorrectionsQuery } from '@/redux/features/pools/poolsApi';
import ReviewCorrectionModal from '@/Components/PoolCorrections/ReviewCorrectionModal';

type TabKey = 'REVIEW_REQUIRED' | 'APPROVED' | 'REJECTED' | 'APPLIED';

const TABS: { key: TabKey; label: string }[] = [
  { key: 'REVIEW_REQUIRED', label: 'Needs review' },
  { key: 'APPLIED', label: 'Applied directly' },
  { key: 'APPROVED', label: 'Approved' },
  { key: 'REJECTED', label: 'Rejected' },
];

export default function PoolCorrectionsPage() {
  const [tab, setTab] = useState<TabKey>('REVIEW_REQUIRED');
  const [currentPage, setCurrentPage] = useState(1);
  const [selected, setSelected] = useState<IPoolCorrection | null>(null);
  const limit = 10;

  const { data, isFetching, isError, error } = useGetPoolCorrectionsQuery(
    { status: tab, page: currentPage, limit },
    { refetchOnMountOrArgChange: true }
  );
  const items = data?.data ?? [];
  const total = data?.meta?.total ?? 0;

  const columns: Column<IPoolCorrection>[] = [
    {
      header: 'Pool',
      accessorKey: 'poolId',
      headerClassName: '!text-xs !font-medium !text-[#6B6D75] !bg-white py-3.5 pl-6',
      cellClassName: 'pl-6 py-4',
      render: (_, row) => (
        <div>
          <span className="font-semibold text-xs text-[#1A1A1E] block">
            {row.poolId && typeof row.poolId === 'object' ? row.poolId.name : 'Pool removed'}
          </span>
          <span className="text-[11px] text-[#8C8E96]">
            {row.poolId && typeof row.poolId === 'object' ? row.poolId.customerId?.name : ''}
          </span>
        </div>
      ),
    },
    {
      header: 'Source',
      accessorKey: 'source',
      headerClassName: '!text-xs !font-medium !text-[#6B6D75] !bg-white py-3.5',
      cellClassName: 'py-4 text-xs text-[#6B6D75]',
      render: (val) => <span>{String(val)}</span>,
    },
    {
      header: 'Changes',
      accessorKey: 'changes',
      headerClassName: '!text-xs !font-medium !text-[#6B6D75] !bg-white py-3.5',
      cellClassName: 'py-4 text-xs text-[#6B6D75]',
      render: (_, row) => <span>{row.changes.map((c) => c.field).join(', ')}</span>,
    },
    {
      header: 'Date',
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
        <Tag
          className={cn(
            'font-medium text-xs rounded-full px-2.5 py-0.5 border-0',
            val === 'APPROVED'
              ? 'bg-[#E8F8F0] text-[#0F9F6E]'
              : val === 'REJECTED'
                ? 'bg-[#FDECEC] text-[#D6493C]'
                : val === 'REVIEW_REQUIRED'
                  ? 'bg-[#FFF4E5] text-[#B54708]'
                  : 'bg-[#F2F4F7] text-[#344054]'
          )}
        >
          {String(val).replace('_', ' ')}
        </Tag>
      ),
    },
    {
      header: '',
      accessorKey: '_id',
      headerClassName: '!bg-white py-3.5 pr-6',
      cellClassName: 'py-4 pr-6 text-right',
      render: (_, row) =>
        row.status === 'REVIEW_REQUIRED' ? (
          <button
            type="button"
            onClick={() => setSelected(row)}
            className="bg-[#1668D6] hover:bg-[#1357b3] text-white text-xs font-medium px-4 py-1.5 rounded-lg transition-colors cursor-pointer shadow-xs"
          >
            Review
          </button>
        ) : null,
    },
  ];

  return (
    <div className="space-y-6">

      <PageWraper
        title="Pool corrections"
        description={<span className="text-[#6B6D75]">Pool and address changes made by technicians and customers</span>}
      >
        <div className="space-y-4">
          <DraggableTabsWrap className="gap-6 border-b border-[#E8E8E4]">
            {TABS.map((t) => (
              <button
                key={t.key}
                type="button"
                onClick={() => {
                  setTab(t.key);
                  setCurrentPage(1);
                }}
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
              {(error as { data?: { error?: { message?: string } } })?.data?.error?.message || 'Could not load corrections.'}
            </div>
          ) : items.length === 0 ? (
            <div className="py-20 text-center text-sm text-[#6B6D75]">Nothing here.</div>
          ) : (
            <div className="bg-white rounded-xl border border-[#E2E4E9] overflow-hidden shadow-xs">
              <ReusableTable
                data={items}
                columns={columns}
                scroll={false}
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

      <ReviewCorrectionModal correction={selected} onClose={() => setSelected(null)} />
    </div>
  );
}

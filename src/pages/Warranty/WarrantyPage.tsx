import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import PageWraper from '@/Components/ui/CustomUi/PageWraper';
import ReusableTable, { Column } from '@/Components/ui/CustomUi/ReuseableTable';
import ReuseSearchInput from '@/Components/ui/CustomUi/ReuseForm/ReuseSearchInput';
import DraggableTabsWrap from '@/Components/ui/CustomUi/DraggableTabsWrap';
import SpinLoader from '@/Components/ui/CustomUi/SpinLoader';
import { Button } from '@/Components/ui/button';
import { Eye, Plus } from 'lucide-react';
import { IWarrantyClaim, WARRANTY_CLOSED_STATUSES, WARRANTY_OPEN_STATUSES } from '@/types';
import { useGetWarrantyClaimsQuery } from '@/redux/features/warranty/warrantyApi';
import { formatDateTime } from '@/utils/dateFormet';
import OpenClaimModal from '@/Components/Warranty/OpenClaimModal';
import { WarrantyBadge, WarrantyStatusTag, apiErrorMessage, roleLabel } from '@/Components/Warranty/warrantyHelpers';

type Tab = 'open' | 'closed' | 'all';
const TABS: { label: string; tab: Tab }[] = [
  { label: 'Open', tab: 'open' },
  { label: 'Closed', tab: 'closed' },
  { label: 'All', tab: 'all' },
];

export default function WarrantyPage() {
  const navigate = useNavigate();
  const [tab, setTab] = useState<Tab>('open');
  const [search, setSearch] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [newClaimOpen, setNewClaimOpen] = useState(false);
  const limit = 10;

  const { data, isFetching, isError, error, refetch } = useGetWarrantyClaimsQuery(
    {
      ...(tab !== 'all' ? { tab } : {}),
      ...(search.trim() ? { searchTerm: search.trim() } : {}),
      page: currentPage,
      limit,
    },
    { refetchOnMountOrArgChange: true },
  );
  const items = data?.data ?? [];
  const total = data?.meta?.total ?? 0;
  const counts = data?.meta?.counts ?? {};
  const sum = (statuses: string[]) => statuses.reduce((n, s) => n + ((counts as Record<string, number>)[s] ?? 0), 0);
  const tabCount: Record<Tab, number> = {
    open: sum(WARRANTY_OPEN_STATUSES),
    closed: sum(WARRANTY_CLOSED_STATUSES),
    all: sum([...WARRANTY_OPEN_STATUSES, ...WARRANTY_CLOSED_STATUSES]),
  };

  const head = '!text-xs !font-medium !text-[#6B6D75] !bg-white py-3.5';
  const columns: Column<IWarrantyClaim>[] = [
    {
      header: 'Number',
      accessorKey: 'number',
      headerClassName: `${head} pl-6`,
      cellClassName: 'pl-6 py-4 text-sm font-medium text-[#16171A]',
      render: (val) => (
        <span translate="no" className="whitespace-nowrap">
          {String(val)}
        </span>
      ),
    },
    {
      header: 'Machine',
      accessorKey: 'machine',
      headerClassName: head,
      cellClassName: 'py-4 text-sm text-[#16171A]',
      render: (_, row) => {
        const detail = [row.model, row.serialNumber].filter(Boolean).join(' · ');
        return (
          <div translate="no">
            <div className="font-medium">{row.machine}</div>
            {detail && <div className="text-xs text-[#6B6D75]">{detail}</div>}
          </div>
        );
      },
    },
    {
      header: 'Pool',
      accessorKey: 'poolId',
      headerClassName: head,
      cellClassName: 'py-4 text-sm text-[#6B6D75]',
      render: (_, row) => <span translate="no">{row.poolId?.name || '—'}</span>,
    },
    {
      header: 'Customer',
      accessorKey: 'customerId',
      headerClassName: head,
      cellClassName: 'py-4 text-sm text-[#16171A]',
      render: (_, row) => <span translate="no">{row.customerId?.name || '—'}</span>,
    },
    {
      header: 'Opened by',
      accessorKey: 'openedBy',
      headerClassName: head,
      cellClassName: 'py-4 text-sm',
      render: (_, row) =>
        row.openedBy ? (
          <div>
            <div className="text-[#16171A]" translate="no">{row.openedBy.name}</div>
            <div className="text-xs text-[#6B6D75]">{roleLabel(row.openedByRole || row.openedBy.role)}</div>
          </div>
        ) : (
          <span className="text-[#6B6D75]">{roleLabel(row.openedByRole) || '—'}</span>
        ),
    },
    {
      header: 'Opened',
      accessorKey: 'createdAt',
      headerClassName: head,
      cellClassName: 'py-4 text-sm text-[#6B6D75]',
      render: (val) => <span>{formatDateTime(val as string)}</span>,
    },
    {
      header: 'Warranty',
      accessorKey: 'withinWarranty',
      headerClassName: head,
      cellClassName: 'py-4',
      render: (_, row) => <WarrantyBadge withinWarranty={row.withinWarranty} warrantyEndsAt={row.warrantyEndsAt} />,
    },
    {
      header: 'Status',
      accessorKey: 'status',
      headerClassName: head,
      cellClassName: 'py-4',
      render: (_, row) => <WarrantyStatusTag status={row.status} />,
    },
    {
      header: '',
      accessorKey: '_id',
      headerClassName: '!bg-white pr-6 py-3.5 text-right',
      cellClassName: 'pr-6 py-4 text-right',
      render: (_, row) => (
        <div className="flex items-center justify-end" onClick={(e) => e.stopPropagation()}>
          <button
            onClick={() => navigate(`/admin/warranty/${row._id}`)}
            className="flex items-center justify-center rounded-lg cursor-pointer hover:bg-[#EAEAE8] transition-colors w-8 h-8 bg-[#F4F4F2] text-[#3A3B40]"
            title="View details"
          >
            <Eye size={16} />
          </button>
        </div>
      ),
    },
  ];

  return (
    <>
      <PageWraper
        title="Warranty"
        description="Machine failures reported by customers, technicians and installers"
        actions={
          <Button onClick={() => setNewClaimOpen(true)}>
            <Plus className="size-4" /> Open claim
          </Button>
        }
      >
        <div className="flex flex-col gap-6">
          <DraggableTabsWrap className="gap-6 border-b border-[#E8E8E4]">
            {TABS.map((t) => {
              const isActive = tab === t.tab;
              return (
                <button
                  key={t.tab}
                  type="button"
                  onClick={() => {
                    setTab(t.tab);
                    setCurrentPage(1);
                  }}
                  className={`flex items-center gap-2 pb-3 text-sm font-medium transition-colors relative cursor-pointer shrink-0 whitespace-nowrap ${isActive ? 'text-[#16171A]' : 'text-[#6B6D75] hover:text-[#16171A]'}`}
                >
                  <span>{t.label}</span>
                  <span
                    className={`text-xs px-2 py-0.5 rounded-full transition-colors ${isActive ? 'bg-[#EEF4FD] text-[#1668D6] font-medium' : 'bg-[#F4F4F2] text-[#9A9CA3] font-normal'}`}
                  >
                    {tabCount[t.tab]}
                  </span>
                  {isActive && <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-[#1668D6] rounded-full" />}
                </button>
              );
            })}
          </DraggableTabsWrap>

          <ReuseSearchInput
            placeholder="Search by number, machine, serial or pool..."
            setSearch={setSearch}
            setPage={setCurrentPage}
            className="w-full sm:w-96"
            inputClassName="h-10 bg-[#F4F4F6] border-0 rounded-xl text-xs text-[#1A1A1E] placeholder:text-[#9A9CA3] focus-visible:ring-0 shadow-none"
          />

          <div className="bg-white rounded-xl border border-[#E8E8E4] overflow-hidden">
            {isFetching ? (
              <div className="py-20 flex justify-center">
                <SpinLoader />
              </div>
            ) : isError ? (
              <div className="py-16 text-center text-sm text-[#D6493C]">
                {apiErrorMessage(error, 'Could not load the warranty claims.')}
                <div>
                  <button type="button" onClick={() => refetch()} className="mt-2 text-[#1668D6] font-medium hover:underline cursor-pointer">
                    Try again
                  </button>
                </div>
              </div>
            ) : items.length === 0 ? (
              <div className="py-16 text-center text-sm text-[#6B6D75]">
                {search.trim()
                  ? 'No claims match your search.'
                  : tab === 'open'
                    ? 'No open warranty claims.'
                    : tab === 'closed'
                      ? 'No closed warranty claims.'
                      : 'No warranty claims yet.'}
              </div>
            ) : (
              <ReusableTable
                data={items}
                columns={columns}
                scroll={false}
                headerClassName="!bg-white border-b border-[#E8E8E4]"
                onRowClick={(row) => navigate(`/admin/warranty/${row._id}`)}
                pagination
                currentPage={currentPage}
                setCurrentPage={setCurrentPage}
                limit={limit}
                total={total}
              />
            )}
          </div>
        </div>
      </PageWraper>

      {newClaimOpen && <OpenClaimModal onClose={() => setNewClaimOpen(false)} />}
    </>
  );
}

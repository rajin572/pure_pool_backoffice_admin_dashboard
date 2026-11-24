import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import PageWraper from '@/Components/ui/CustomUi/PageWraper';
import ReusableTable, { Column } from '@/Components/ui/CustomUi/ReuseableTable';
import SpinLoader from '@/Components/ui/CustomUi/SpinLoader';
import Tag from '@/Components/ui/CustomUi/ReuseTag';
import { ISignup, ISignupStatus } from '@/types';
import { useGetSignupsQuery } from '@/redux/features/signups/signupsApi';
import { cn } from '@/lib/utils';
import DraggableTabsWrap from '@/Components/ui/CustomUi/DraggableTabsWrap';

const TAB_KEYS: ISignupStatus[] = ['WAITING', 'APPROVED', 'TURNED_DOWN'];
const TAB_LABELS: Record<ISignupStatus, string> = {
  WAITING: 'Waiting',
  APPROVED: 'Approved',
  TURNED_DOWN: 'Turned down',
};

function getWaitingColor(days: number): string {
  if (days >= 3) return 'text-[#D6493C]';
  if (days >= 1) return 'text-[#C77A0A]';
  return 'text-[#6B6D75]';
}

function getRowBgClass(days: number): string {
  if (days >= 3) return '!bg-[#FDECEC]/40 hover:!bg-[#FDECEC]/70';
  if (days >= 1) return '!bg-[#FFF8EC] hover:!bg-[#FFF8EC]/80';
  return '!bg-white hover:!bg-[#F4F4F2]';
}

export default function SignupsPage() {
  const navigate = useNavigate();
  const [tab, setTab] = useState<ISignupStatus>('WAITING');
  const [currentPage, setCurrentPage] = useState(1);
  const limit = 10;

  const { data, isFetching, isError, error } = useGetSignupsQuery(
    { page: currentPage, limit, status: tab },
    { refetchOnMountOrArgChange: true }
  );
  const items = data?.data ?? [];
  const total = data?.meta?.total ?? 0;
  const counts = data?.meta?.counts ?? {};

  const baseColumns: Column<ISignup>[] = [
    {
      header: 'Name',
      accessorKey: 'customer',
      headerClassName: '!text-xs !font-medium !text-[#6B6D75] !bg-white py-3.5 pl-6',
      cellClassName: 'pl-6 py-4 font-medium text-sm text-[#1A1A1E]',
      render: (_, row) => <span className="font-semibold text-[#1A1A1E]">{row.customer?.name || '—'}</span>,
    },
    {
      header: 'Email',
      accessorKey: 'customer',
      headerClassName: '!text-xs !font-medium !text-[#6B6D75] !bg-white py-3.5',
      cellClassName: 'py-4 text-sm text-[#6B6D75]',
      render: (_, row) => <span>{row.customer?.email || '—'}</span>,
    },
    {
      header: 'Waiting',
      accessorKey: 'waitingDays',
      headerClassName: '!text-xs !font-medium !text-[#6B6D75] !bg-white py-3.5',
      cellClassName: 'py-4 text-sm font-medium',
      render: (val, row) => (
        <span className={getWaitingColor(row.waitingDays)}>
          {row.waitingDays === 0 ? 'Today' : `${val} day${row.waitingDays === 1 ? '' : 's'}`}
        </span>
      ),
    },
    {
      header: 'Progress',
      accessorKey: 'progress',
      headerClassName: '!text-xs !font-medium !text-[#6B6D75] !bg-white py-3.5',
      cellClassName: 'py-4 text-sm',
      render: (_, row) => {
        if (row.status === 'APPROVED') {
          return (
            <Tag className="bg-[#E8F8F0] text-[#0F9F6E] font-medium text-xs rounded-full px-3 py-0.5">
              Approved
            </Tag>
          );
        }
        if (row.status === 'TURNED_DOWN') {
          return <span className="text-sm font-medium text-[#D6493C]">Turned down</span>;
        }
        const labels: Record<string, string> = {
          EMAIL_NOT_VERIFIED: 'Email not verified',
          POOL_DETAILS_MISSING: 'Pool details missing',
          READY_FOR_REVIEW: 'Ready for review',
          IN_PROGRESS: 'In progress',
        };
        return <span className="text-sm font-medium text-[#C77A0A]">{labels[row.progress] || row.progress}</span>;
      },
    },
  ];

  const columns: Column<ISignup>[] =
    tab === 'WAITING'
      ? [
          ...baseColumns,
          {
            header: '',
            accessorKey: '_id',
            headerClassName: '!bg-white pr-6 py-3.5 text-right',
            cellClassName: 'pr-6 py-4 text-right',
            render: (_, row) => (
              <div className="flex items-center justify-end" onClick={(e) => e.stopPropagation()}>
                <button
                  type="button"
                  onClick={() => navigate(`/admin/signups/${row._id}`)}
                  className="bg-[#1668D6] hover:bg-[#1357b3] text-white text-xs font-medium px-4 py-1.5 rounded-lg transition-colors cursor-pointer shadow-xs"
                >
                  Review
                </button>
              </div>
            ),
          },
        ]
      : baseColumns;

  return (
    <>

      <PageWraper
        title="Sign-ups"
        description={<span className="text-[#6B6D75]">New customers waiting to be approved</span>}
      >
        {isFetching ? (
          <div className="py-20 flex justify-center">
            <SpinLoader />
          </div>
        ) : isError ? (
          <div className="py-20 text-center text-sm text-[#D6493C]">
            {(error as { data?: { error?: { message?: string } } })?.data?.error?.message ||
              'Could not load sign-ups.'}
          </div>
        ) : (
          <div className="flex flex-col gap-6">
            <DraggableTabsWrap className="gap-6 border-b border-[#E8E8E4]">
              {TAB_KEYS.map((t) => {
                const isActive = tab === t;
                return (
                  <button
                    key={t}
                    type="button"
                    onClick={() => {
                      setTab(t);
                      setCurrentPage(1);
                    }}
                    className={cn(
                      'flex items-center gap-2 pb-3 text-sm font-medium transition-colors relative cursor-pointer shrink-0 whitespace-nowrap',
                      isActive ? 'text-[#16171A]' : 'text-[#6B6D75] hover:text-[#16171A]'
                    )}
                  >
                    <span>{TAB_LABELS[t]}</span>
                    <span
                      className={cn(
                        'text-xs px-2 py-0.5 rounded-full transition-colors',
                        isActive
                          ? 'bg-[#EEF4FD] text-[#1668D6] font-medium'
                          : 'bg-[#F4F4F2] text-[#9A9CA3] font-normal'
                      )}
                    >
                      {counts[t] ?? 0}
                    </span>
                    {isActive && (
                      <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-[#1668D6] rounded-full" />
                    )}
                  </button>
                );
              })}
            </DraggableTabsWrap>

            {items.length === 0 ? (
              <div className="py-16 text-center text-sm text-[#6B6D75]">No sign-ups in this state.</div>
            ) : (
              <div className="bg-white rounded-2xl border border-[#E8E8E4] overflow-hidden shadow-sm">
                <ReusableTable
                  data={items}
                  columns={columns}
                  scroll={false}
                  headerClassName="!bg-white border-b border-[#E8E8E4]"
                  onRowClick={(row) => navigate(`/admin/signups/${row._id}`)}
                  rowClassName={(row) => getRowBgClass(row.waitingDays)}
                  pagination
                  currentPage={currentPage}
                  setCurrentPage={setCurrentPage}
                  limit={limit}
                  total={total}
                />
              </div>
            )}
          </div>
        )}
      </PageWraper>
    </>
  );
}

import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import PageWraper from '@/Components/ui/CustomUi/PageWraper';
import ReuseSearchInput from '@/Components/ui/CustomUi/ReuseForm/ReuseSearchInput';
import ReusableTable, { Column } from '@/Components/ui/CustomUi/ReuseableTable';
import EmergencyBanner from '@/Components/ui/CustomUi/EmergencyBanner';
import SpinLoader from '@/Components/ui/CustomUi/SpinLoader';
import Tag from '@/Components/ui/CustomUi/ReuseTag';
import { ISignup, ISignupStatus } from '@/types';
import { getSignupsList } from '@/Components/Signups/data';
import { cn } from '@/lib/utils';
import DraggableTabsWrap from '@/Components/ui/CustomUi/DraggableTabsWrap';

// TODO: wire to useGetSignupsQuery once the endpoint exists.
/*
import { useGetSignupsQuery } from '@/redux/features/signups/signupsApi';
*/

const TAB_KEYS: ISignupStatus[] = ['Waiting', 'Approved', 'Turned down'];

function parseWaitingDays(waiting: string): number {
  if (waiting.toLowerCase().includes('today')) return 0;
  const match = waiting.match(/(\d+)/);
  if (!match) return 0;
  return parseInt(match[1], 10);
}

function getWaitingColor(waiting: string): string {
  const days = parseWaitingDays(waiting);
  if (days >= 3) return 'text-[#D6493C]';
  if (days >= 1) return 'text-[#C77A0A]';
  return 'text-[#6B6D75]';
}

function getRowBgClass(waiting: string): string {
  const days = parseWaitingDays(waiting);
  if (days >= 3) return '!bg-[#FDECEC]/40 hover:!bg-[#FDECEC]/70';
  if (days >= 1) return '!bg-[#FFF8EC] hover:!bg-[#FFF8EC]/80';
  return '!bg-white hover:!bg-[#F4F4F2]';
}

export default function SignupsPage() {
  const navigate = useNavigate();
  const [tab, setTab] = useState<ISignupStatus>('Waiting');
  const [_search, setSearch] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const limit = 10;

  // TODO: wire to useGetSignupsQuery once the endpoint exists.
  /*
  const { data, isFetching } = useGetSignupsQuery(
    {
      page: currentPage,
      limit,
      searchTerm: _search.length > 0 ? _search : undefined,
      status: tab,
    },
    { refetchOnMountOrArgChange: true }
  );
  const items = data?.data?.data ?? [];
  const total = data?.data?.meta?.total ?? 0;
  */

  const isFetching = false;
  const signupsList = getSignupsList();
  const items = signupsList.filter((s) => s.status === tab);
  const total = items.length;

  const baseColumns: Column<ISignup>[] = [
    {
      header: 'Name',
      accessorKey: 'name',
      headerClassName: '!text-xs !font-medium !text-[#6B6D75] !bg-white py-3.5 pl-6',
      cellClassName: 'pl-6 py-4 font-medium text-sm text-[#1A1A1E]',
      render: (val) => <span className="font-semibold text-[#1A1A1E]">{val}</span>,
    },
    {
      header: 'Email',
      accessorKey: 'email',
      headerClassName: '!text-xs !font-medium !text-[#6B6D75] !bg-white py-3.5',
      cellClassName: 'py-4 text-sm text-[#6B6D75]',
      render: (val) => <span>{val}</span>,
    },
    {
      header: 'Waiting',
      accessorKey: 'waitingDays',
      headerClassName: '!text-xs !font-medium !text-[#6B6D75] !bg-white py-3.5',
      cellClassName: 'py-4 text-sm font-medium',
      render: (val, row) => (
        <span className={getWaitingColor(row.waitingDays)}>{val}</span>
      ),
    },
    {
      header: 'Progress',
      accessorKey: 'status',
      headerClassName: '!text-xs !font-medium !text-[#6B6D75] !bg-white py-3.5',
      cellClassName: 'py-4 text-sm',
      render: (_, row) => {
        if (row.status === 'Approved') {
          return (
            <Tag className="bg-[#E8F8F0] text-[#0F9F6E] font-medium text-xs rounded-full px-3 py-0.5">
              Approved
            </Tag>
          );
        }
        if (row.status === 'Turned down') {
          return <span className="text-sm font-medium text-[#D6493C]">Turned down</span>;
        }
        return <span className="text-sm font-medium text-[#C77A0A]">Pending</span>;
      },
    },
  ];

  const columns: Column<ISignup>[] =
    tab === 'Waiting'
      ? [
        ...baseColumns,
        {
          header: '',
          accessorKey: 'id',
          headerClassName: '!bg-white pr-6 py-3.5 text-right',
          cellClassName: 'pr-6 py-4 text-right',
          render: (_, row) => (
            <div className="flex items-center justify-end" onClick={(e) => e.stopPropagation()}>
              <button
                type="button"
                onClick={() => navigate(`/admin/signups/${row.id}`)}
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
      {/* Top Emergency Notification Banner */}
      <EmergencyBanner viewHref="/admin/emergency" />

      <PageWraper
        title="Sign-ups"
        description={<span className="text-[#6B6D75]">New customers waiting to be approved</span>}
      >
        {isFetching ? (
          <div className="py-20 flex justify-center">
            <SpinLoader />
          </div>
        ) : (
          <div className="flex flex-col gap-6">
            {/* Underline Tabs matching design */}
            <DraggableTabsWrap className="gap-6 border-b border-[#E8E8E4]">
              {TAB_KEYS.map((t) => {
                const isActive = tab === t;
                const count = signupsList.filter((s) => s.status === t).length;
                return (
                  <button
                    key={t}
                    type="button"
                    onClick={() => setTab(t)}
                    className={cn(
                      'flex items-center gap-2 pb-3 text-sm font-medium transition-colors relative cursor-pointer shrink-0 whitespace-nowrap',
                      isActive ? 'text-[#16171A]' : 'text-[#6B6D75] hover:text-[#16171A]'
                    )}
                  >
                    <span>{t}</span>
                    <span
                      className={cn(
                        'text-xs px-2 py-0.5 rounded-full transition-colors',
                        isActive
                          ? 'bg-[#EEF4FD] text-[#1668D6] font-medium'
                          : 'bg-[#F4F4F2] text-[#9A9CA3] font-normal'
                      )}
                    >
                      {count}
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
                placeholder="Search sign-ups..."
                setSearch={setSearch}
                setPage={setCurrentPage}
                inputClassName="bg-[#F4F4F2] border-[#E8E8E4] rounded-xl h-11 text-sm placeholder:text-[#9A9CA3]"
              />
            </div>

            {/* Signups Reusable Table */}
            <div className="bg-white rounded-2xl border border-[#E8E8E4] overflow-hidden shadow-sm">
              <ReusableTable
                data={items}
                columns={columns}
                scroll={false}
                headerClassName="!bg-white border-b border-[#E8E8E4]"
                onRowClick={(row) => navigate(`/admin/signups/${row.id}`)}
                rowClassName={(row) => getRowBgClass(row.waitingDays)}
                pagination
                currentPage={currentPage}
                setCurrentPage={setCurrentPage}
                limit={limit}
                total={total}
              />
            </div>
          </div>
        )}
      </PageWraper>
    </>
  );
}

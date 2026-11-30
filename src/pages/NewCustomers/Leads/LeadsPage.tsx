import { useState } from 'react';
import PageWraper from '@/Components/ui/CustomUi/PageWraper';
import ReusableTable, { Column } from '@/Components/ui/CustomUi/ReuseableTable';
import SpinLoader from '@/Components/ui/CustomUi/SpinLoader';
import DraggableTabsWrap from '@/Components/ui/CustomUi/DraggableTabsWrap';
import LeadDetailModal, { LEAD_STATUSES, LEAD_STATUS_LABELS } from '@/Components/Leads/LeadDetailModal';
import { useGetLeadsQuery } from '@/redux/features/leads/leadsApi';
import { useGetStaffListQuery } from '@/redux/features/staff/staffApi';
import { formatDate } from '@/utils/dateFormet';
import { cn } from '@/lib/utils';
import type { ILead, TLeadStatus } from '@/types';

export default function LeadsPage() {
  const [tab, setTab] = useState<TLeadStatus>('NEW');
  const [currentPage, setCurrentPage] = useState(1);
  const [selected, setSelected] = useState<ILead | null>(null);
  const limit = 10;

  const { data, isFetching, isError, error, refetch } = useGetLeadsQuery(
    { page: currentPage, limit, status: tab },
    { refetchOnMountOrArgChange: true }
  );
  // The backend sends no per-status counts, so each tab asks for one row and reads `meta.total`.
  const countNew = useGetLeadsQuery({ page: 1, limit: 1, status: 'NEW' });
  const countContacted = useGetLeadsQuery({ page: 1, limit: 1, status: 'CONTACTED' });
  const countConverted = useGetLeadsQuery({ page: 1, limit: 1, status: 'CONVERTED' });
  const countClosed = useGetLeadsQuery({ page: 1, limit: 1, status: 'CLOSED' });
  const tabCounts: Record<TLeadStatus, number | undefined> = {
    NEW: countNew.data?.meta?.total,
    CONTACTED: countContacted.data?.meta?.total,
    CONVERTED: countConverted.data?.meta?.total,
    CLOSED: countClosed.data?.meta?.total,
  };
  const { data: staffData } = useGetStaffListQuery();
  const staffName = new Map((staffData?.data ?? []).map((s) => [s._id, s.name]));
  const items = data?.data ?? [];
  const total = data?.meta?.total ?? 0;

  const head = '!text-xs !font-medium !text-[#6B6D75] !bg-white py-3.5';
  const columns: Column<ILead>[] = [
    {
      header: 'Name',
      accessorKey: 'name',
      headerClassName: `${head} pl-6`,
      cellClassName: 'pl-6 py-4 text-sm',
      render: (_, row) => <span className="font-semibold text-[#1A1A1E]">{row.name}</span>,
    },
    {
      header: 'Contact',
      accessorKey: 'email',
      headerClassName: head,
      cellClassName: 'py-4 text-sm text-[#6B6D75]',
      render: (_, row) => (
        <div className="flex flex-col">
          <span>{row.email}</span>
          {row.phone && <span className="text-xs">{row.phone}</span>}
        </div>
      ),
    },
    {
      header: 'Type',
      accessorKey: 'kind',
      headerClassName: head,
      cellClassName: 'py-4 text-sm text-[#1A1A1E]',
      render: (_, row) => (row.kind === 'CONTACT' ? 'Contact message' : 'Quote request'),
    },
    {
      header: 'Plan / pool',
      accessorKey: 'selectedPlanCode',
      headerClassName: head,
      cellClassName: 'py-4 text-sm text-[#6B6D75]',
      render: (_, row) => [row.selectedPlanCode, row.poolSize].filter(Boolean).join(' · ') || '—',
    },
    {
      header: 'Assigned to',
      accessorKey: 'assignedTo',
      headerClassName: head,
      cellClassName: 'py-4 text-sm text-[#6B6D75]',
      render: (_, row) => (row.assignedTo ? staffName.get(row.assignedTo) || 'Staff member' : '—'),
    },
    {
      header: 'Received',
      accessorKey: 'createdAt',
      headerClassName: `${head} pr-6`,
      cellClassName: 'pr-6 py-4 text-sm text-[#6B6D75]',
      render: (_, row) => formatDate(row.createdAt),
    },
  ];

  return (
    <PageWraper
      title="Leads"
      description={<span className="text-[#6B6D75]">Quote requests and messages from the public website</span>}
    >
      <div className="flex flex-col gap-6">
        <DraggableTabsWrap className="gap-6 border-b border-[#E8E8E4]">
          {LEAD_STATUSES.map((s) => (
            <button
              key={s}
              type="button"
              onClick={() => {
                setTab(s);
                setCurrentPage(1);
              }}
              className={cn(
                'pb-3 text-sm font-medium transition-colors relative cursor-pointer shrink-0 whitespace-nowrap',
                tab === s ? 'text-[#16171A]' : 'text-[#6B6D75] hover:text-[#16171A]'
              )}
            >
              <span className="inline-flex items-center gap-2">
                {LEAD_STATUS_LABELS[s]}
                {tabCounts[s] !== undefined && (
                  <span
                    className={cn(
                      'text-xs px-2 py-0.5 rounded-full',
                      tab === s ? 'bg-[#EEF4FD] text-[#1668D6] font-medium' : 'bg-[#F4F4F2] text-[#9A9CA3] font-normal'
                    )}
                  >
                    {tabCounts[s]}
                  </span>
                )}
              </span>
              {tab === s && <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-[#1668D6] rounded-full" />}
            </button>
          ))}
        </DraggableTabsWrap>

        {isFetching ? (
          <div className="py-20 flex justify-center">
            <SpinLoader />
          </div>
        ) : isError ? (
          <div className="py-16 text-center text-sm text-[#D6493C] flex flex-col items-center gap-3">
            <span>
              {(error as { data?: { error?: { message?: string } } })?.data?.error?.message ||
                'Could not load leads.'}
            </span>
            <button type="button" onClick={() => refetch()} className="text-[#1668D6] font-medium cursor-pointer">
              Try again
            </button>
          </div>
        ) : items.length === 0 ? (
          <div className="py-16 text-center text-sm text-[#6B6D75]">No leads in this state.</div>
        ) : (
          <div className="bg-white rounded-2xl border border-[#E8E8E4] overflow-hidden shadow-sm">
            <ReusableTable
              data={items}
              columns={columns}
              scroll={false}
              headerClassName="!bg-white border-b border-[#E8E8E4]"
              onRowClick={(row) => setSelected(row)}
              pagination
              currentPage={currentPage}
              setCurrentPage={setCurrentPage}
              limit={limit}
              total={total}
            />
          </div>
        )}
      </div>

      {selected && (
        <LeadDetailModal key={selected._id} lead={selected} onClose={() => setSelected(null)} />
      )}
    </PageWraper>
  );
}

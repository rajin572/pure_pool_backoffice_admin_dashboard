import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import PageWraper from '@/Components/ui/CustomUi/PageWraper';
import ReusableTable, { Column } from '@/Components/ui/CustomUi/ReuseableTable';
import AssignJobModal from '@/Components/Requests/AssignJobModal';
import SpinLoader from '@/Components/ui/CustomUi/SpinLoader';
import NewRequestModal from '@/Components/Requests/NewRequestModal';
import { Button } from '@/Components/ui/button';
import { Eye, Plus } from 'lucide-react';
import { IServiceRequest, REQUEST_KIND_LABEL, TRequestStatus } from '@/types';
import { useGetRequestsQuery } from '@/redux/features/requests/requestsApi';
import { formatDateTime } from '@/utils/dateFormet';
import DraggableTabsWrap from '@/Components/ui/CustomUi/DraggableTabsWrap';

const nameOf = (v: { name: string } | string | null | undefined) => (v && typeof v === 'object' ? v.name : v || '—');

const TABS: { label: string; status: TRequestStatus }[] = [
  { label: 'New', status: 'NEW' },
  { label: 'Assigned', status: 'ASSIGNED' },
  { label: 'In progress', status: 'IN_PROGRESS' },
  { label: 'Done', status: 'DONE' },
  { label: 'Cancelled', status: 'CANCELLED' },
];

export default function RequestsPage() {
  const navigate = useNavigate();
  const [tab, setTab] = useState<TRequestStatus>('NEW');
  const [currentPage, setCurrentPage] = useState(1);
  const limit = 10;

  const { data, isFetching } = useGetRequestsQuery(
    { status: tab, page: currentPage, limit },
    { refetchOnMountOrArgChange: true },
  );
  const items = data?.data ?? [];
  const total = data?.meta?.total ?? 0;
  const counts = data?.meta?.counts ?? {};

  const [assignJob, setAssignJob] = useState<IServiceRequest | null>(null);
  const [newRequestOpen, setNewRequestOpen] = useState(false);

  const baseColumns: Column<IServiceRequest>[] = [
    {
      header: 'Customer',
      accessorKey: 'customerId',
      headerClassName: '!text-xs !font-medium !text-[#6B6D75] !bg-white pl-6 py-3.5',
      cellClassName: 'pl-6 py-4 text-sm',
      render: (_, row) => {
        const isEmergency = row.urgency === 'EMERGENCY';
        const isUrgent = row.urgency === 'URGENT' || row.urgency === 'HIGH';
        return (
          <div className="relative font-medium text-[#16171A]">
            {isEmergency && <span className="absolute -left-6 top-[-16px] bottom-[-16px] w-[3px] bg-[#D6493C]" />}
            {isUrgent && <span className="absolute -left-6 top-[-16px] bottom-[-16px] w-[3px] bg-[#C77A0A]" />}
            {nameOf(row.customerId)}
          </div>
        );
      },
    },
    {
      header: 'Pool',
      accessorKey: 'poolId',
      headerClassName: '!text-xs !font-medium !text-[#6B6D75] !bg-white py-3.5',
      cellClassName: 'py-4 text-sm text-[#6B6D75]',
      render: (_, row) => <span>{nameOf(row.poolId)}</span>,
    },
    {
      header: 'What they need',
      accessorKey: 'kind',
      headerClassName: '!text-xs !font-medium !text-[#6B6D75] !bg-white py-3.5',
      cellClassName: 'py-4 text-sm text-[#16171A]',
      render: (_, row) => <span>{row.title || REQUEST_KIND_LABEL[row.kind]}</span>,
    },
    {
      header: 'Urgency',
      accessorKey: 'urgency',
      headerClassName: '!text-xs !font-medium !text-[#6B6D75] !bg-white py-3.5',
      cellClassName: 'py-4 text-sm',
      render: (val) => {
        if (val === 'EMERGENCY') {
          return <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-[#FDEDED] text-[#D6493C]">Emergency</span>;
        }
        if (val === 'URGENT' || val === 'HIGH') {
          return <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-[#FEF6E7] text-[#C77A0A]">Urgent</span>;
        }
        if (val === 'NORMAL') {
          return <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-[#F4F4F2] text-[#6B6D75]">Normal</span>;
        }
        return <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-[#F4F4F2] text-[#6B6D75]">Low</span>;
      },
    },
    {
      header: 'When they asked',
      accessorKey: 'createdAt',
      headerClassName: '!text-xs !font-medium !text-[#6B6D75] !bg-white py-3.5',
      cellClassName: 'py-4 text-sm text-[#6B6D75]',
      render: (val) => <span>{formatDateTime(val as string)}</span>,
    },
  ];

  const columns: Column<IServiceRequest>[] =
    tab === 'NEW'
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
                onClick={() => setAssignJob(row)}
                className="text-xs font-medium px-4 py-1.5 rounded-lg cursor-pointer hover:bg-blue-100 transition-colors bg-[#EEF4FD] text-[#1668D6] border border-[#D0E3F9]"
              >
                Assign
              </button>
            </div>
          ),
        },
      ]
      : [
        ...baseColumns,
        {
          header: 'Technician',
          accessorKey: 'technicianId',
          headerClassName: '!text-xs !font-medium !text-[#6B6D75] !bg-white py-3.5',
          cellClassName: 'py-4 text-sm text-[#16171A]',
          render: (_, row) => <span>{row.technicianId ? nameOf(row.technicianId) : '—'}</span>,
        },
        {
          header: '',
          accessorKey: '_id',
          headerClassName: '!bg-white pr-6 py-3.5 text-right',
          cellClassName: 'pr-6 py-4 text-right',
          render: (_, row) => (
            <div className="flex items-center justify-end" onClick={(e) => e.stopPropagation()}>
              <button
                onClick={() => navigate(`/admin/requests/${row._id}`)}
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
        title="Requests"
        description="Things customers have asked for"
        actions={
          <Button onClick={() => setNewRequestOpen(true)}>
            <Plus className="size-4" /> New request
          </Button>
        }
      >
        <div className="flex flex-col gap-6">
          <DraggableTabsWrap className="gap-6 border-b border-[#E8E8E4]">
            {TABS.map((t) => {
              const isActive = tab === t.status;
              const count = counts[t.status] ?? 0;
              return (
                <button
                  key={t.status}
                  type="button"
                  onClick={() => { setTab(t.status); setCurrentPage(1); }}
                  className={`flex items-center gap-2 pb-3 text-sm font-medium transition-colors relative cursor-pointer shrink-0 whitespace-nowrap ${isActive ? 'text-[#16171A]' : 'text-[#6B6D75] hover:text-[#16171A]'}`}
                >
                  <span>{t.label}</span>
                  <span
                    className={`text-xs px-2 py-0.5 rounded-full transition-colors ${isActive ? 'bg-[#EEF4FD] text-[#1668D6] font-medium' : 'bg-[#F4F4F2] text-[#9A9CA3] font-normal'}`}
                  >
                    {count}
                  </span>
                  {isActive && <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-[#1668D6] rounded-full" />}
                </button>
              );
            })}
          </DraggableTabsWrap>

          <div className="bg-white rounded-xl border border-[#E8E8E4] overflow-hidden">
            {isFetching ? (
              <div className="py-20 flex justify-center">
                <SpinLoader />
              </div>
            ) : items.length === 0 ? (
              <div className="py-16 text-center text-sm text-[#6B6D75]">No requests in this tab.</div>
            ) : (
              <ReusableTable
                data={items}
                columns={columns}
                scroll={false}
                headerClassName="!bg-white border-b border-[#E8E8E4]"
                onRowClick={(row) => navigate(`/admin/requests/${row._id}`)}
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

      {newRequestOpen && <NewRequestModal onClose={() => setNewRequestOpen(false)} />}

      {assignJob && (
        <AssignJobModal
          open={!!assignJob}
          request={assignJob}
          onClose={() => setAssignJob(null)}
        />
      )}
    </>
  );
}

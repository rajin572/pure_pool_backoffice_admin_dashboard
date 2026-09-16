import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import PageWraper from '@/Components/ui/CustomUi/PageWraper';
import ReuseSearchInput from '@/Components/ui/CustomUi/ReuseForm/ReuseSearchInput';
import ReusableTable, { Column } from '@/Components/ui/CustomUi/ReuseableTable';
import AssignJobModal from '@/Components/Schedule/AssignJobModal';
import EmergencyBanner from '@/Components/ui/CustomUi/EmergencyBanner';
import SpinLoader from '@/Components/ui/CustomUi/SpinLoader';
import { Eye } from 'lucide-react';
import { IRequestData } from '@/types/requests.type';
import { getRequestsList } from '@/Components/Requests/data';
import DraggableTabsWrap from '@/Components/ui/CustomUi/DraggableTabsWrap';

// TODO: wire to useGetRequestsQuery once the endpoint exists.
/*
import { useGetRequestsQuery } from '@/redux/features/requests/requestsApi';
*/

export default function RequestsPage() {
  const navigate = useNavigate();
  const [tab, setTab] = useState<'New' | 'Assigned' | 'In progress' | 'Done'>('New');
  const [_search, setSearch] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const limit = 10;

  // TODO: wire to useGetRequestsQuery once the endpoint exists.
  /*
  const { data, isFetching } = useGetRequestsQuery();
  const items = data?.data ?? [];
  */

  const isFetching = false;
  const requestsList = getRequestsList();
  const items = requestsList.filter((r) => r.status === tab);
  const total = items.length;

  const [assignJob, setAssignJob] = useState<{
    request: IRequestData;
    title: string;
    address: string;
  } | null>(null);

  const tabLabels: ('New' | 'Assigned' | 'In progress' | 'Done')[] = [
    'New',
    'Assigned',
    'In progress',
    'Done',
  ];

  const handleOpenAssign = (req: IRequestData) => {
    setAssignJob({
      request: req,
      title: `${req.type} — ${req.customer}`,
      address: `${req.pool}, Madrid`,
    });
  };

  const handleAssignSuccess = () => {
    setAssignJob(null);
  };

  // Common columns matching design
  const baseColumns: Column<IRequestData>[] = [
    {
      header: 'Customer',
      accessorKey: 'customer',
      headerClassName: '!text-xs !font-medium !text-[#6B6D75] !bg-white pl-6 py-3.5',
      cellClassName: 'pl-6 py-4 text-sm',
      render: (val, row) => {
        const isEmergency = row.urgency === 'emergency';
        const isUrgent = row.urgency === 'urgent' || row.urgency === 'high';
        return (
          <div className="relative font-medium text-[#16171A]">
            {isEmergency && (
              <span className="absolute -left-6 top-[-16px] bottom-[-16px] w-[3px] bg-[#D6493C]" />
            )}
            {isUrgent && (
              <span className="absolute -left-6 top-[-16px] bottom-[-16px] w-[3px] bg-[#C77A0A]" />
            )}
            {val}
          </div>
        );
      },
    },
    {
      header: 'Pool',
      accessorKey: 'pool',
      headerClassName: '!text-xs !font-medium !text-[#6B6D75] !bg-white py-3.5',
      cellClassName: 'py-4 text-sm text-[#6B6D75]',
      render: (val) => <span>{val}</span>,
    },
    {
      header: 'What they need',
      accessorKey: 'type',
      headerClassName: '!text-xs !font-medium !text-[#6B6D75] !bg-white py-3.5',
      cellClassName: 'py-4 text-sm text-[#16171A]',
      render: (val) => <span>{val}</span>,
    },
    {
      header: 'Urgency',
      accessorKey: 'urgency',
      headerClassName: '!text-xs !font-medium !text-[#6B6D75] !bg-white py-3.5',
      cellClassName: 'py-4 text-sm',
      render: (val) => {
        if (val === 'emergency') {
          return (
            <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-[#FDEDED] text-[#D6493C]">
              Emergency
            </span>
          );
        }
        if (val === 'urgent' || val === 'high') {
          return (
            <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-[#FEF6E7] text-[#C77A0A]">
              Urgent
            </span>
          );
        }
        if (val === 'normal') {
          return (
            <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-[#F4F4F2] text-[#6B6D75]">
              Normal
            </span>
          );
        }
        return (
          <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-[#F4F4F2] text-[#6B6D75]">
            Low
          </span>
        );
      },
    },
    {
      header: 'When they asked',
      accessorKey: 'age',
      headerClassName: '!text-xs !font-medium !text-[#6B6D75] !bg-white py-3.5',
      cellClassName: 'py-4 text-sm text-[#6B6D75]',
      render: (val) => <span>{val} ago</span>,
    },
    {
      header: 'Status',
      accessorKey: 'status',
      headerClassName: '!text-xs !font-medium !text-[#6B6D75] !bg-white py-3.5',
      cellClassName: 'py-4 text-sm',
      render: (val) => {
        if (val === 'Done') {
          return (
            <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-[#E8F8F0] text-[#0F9F6E]">
              Done
            </span>
          );
        }
        if (val === 'In progress') {
          return (
            <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-[#EEF4FD] text-[#1668D6]">
              In progress
            </span>
          );
        }
        if (val === 'Assigned') {
          return (
            <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-[#FEF6E7] text-[#C77A0A]">
              Assigned
            </span>
          );
        }
        return (
          <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-[#F4F4F2] text-[#6B6D75]">
            New
          </span>
        );
      },
    },
  ];

  // Dynamic columns: In 'Assigned', 'In progress', 'Done', include Technician column
  const columns: Column<IRequestData>[] =
    tab === 'New'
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
                onClick={() => handleOpenAssign(row)}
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
          accessorKey: 'technician',
          headerClassName: '!text-xs !font-medium !text-[#6B6D75] !bg-white py-3.5',
          cellClassName: 'py-4 text-sm text-[#16171A]',
          render: (val) => <span>{val || '—'}</span>,
        },
        {
          header: '',
          accessorKey: 'id',
          headerClassName: '!bg-white pr-6 py-3.5 text-right',
          cellClassName: 'pr-6 py-4 text-right',
          render: (_, row) => (
            <div className="flex items-center justify-end" onClick={(e) => e.stopPropagation()}>
              <button
                onClick={() => navigate(`/admin/requests/${row.id}`)}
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
      {/* Top Emergency Notification Banner */}
      <EmergencyBanner viewHref="/admin/emergency" />

      <PageWraper title="Requests" description="Things customers have asked for">
        {isFetching ? (
          <div className="py-20 flex justify-center">
            <SpinLoader />
          </div>
        ) : (
          <div className="flex flex-col gap-6">
            {/* Underline Tabs matching design */}
            <DraggableTabsWrap className="gap-6 border-b border-[#E8E8E4]">
              {tabLabels.map((t) => {
                const isActive = tab === t;
                const count = requestsList.filter((r) => r.status === t).length;
                return (
                  <button
                    key={t}
                    type="button"
                    onClick={() => setTab(t)}
                    className={`flex items-center gap-2 pb-3 text-sm font-medium transition-colors relative cursor-pointer shrink-0 whitespace-nowrap ${isActive ? 'text-[#16171A]' : 'text-[#6B6D75] hover:text-[#16171A]'
                      }`}
                  >
                    <span>{t}</span>
                    <span
                      className={`text-xs px-2 py-0.5 rounded-full transition-colors ${isActive
                        ? 'bg-[#EEF4FD] text-[#1668D6] font-medium'
                        : 'bg-[#F4F4F2] text-[#9A9CA3] font-normal'
                        }`}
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
                placeholder="Search requests..."
                setSearch={setSearch}
                setPage={setCurrentPage}
              />
            </div>

            {/* Requests Table */}
            <div className="bg-white rounded-xl border border-[#E8E8E4] overflow-hidden">
              <ReusableTable
                data={items}
                columns={columns}
                scroll={false}
                headerClassName="!bg-white border-b border-[#E8E8E4]"
                onRowClick={(row) => navigate(`/admin/requests/${row.id}`)}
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

      {/* Assign Job Modal */}
      {assignJob && (
        <AssignJobModal
          open={!!assignJob}
          jobTitle={assignJob.title}
          jobAddress={assignJob.address}
          onClose={() => {
            handleAssignSuccess();
            setAssignJob(null);
          }}
        />
      )}
    </>
  );
}

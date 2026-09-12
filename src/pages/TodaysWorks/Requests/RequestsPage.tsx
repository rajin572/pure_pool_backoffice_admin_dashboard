import { useState } from 'react';
import PageWraper from '@/Components/ui/CustomUi/PageWraper';
import ReuseSearchInput from '@/Components/ui/CustomUi/ReuseForm/ReuseSearchInput';
import ReusableTable, { Column } from '@/Components/ui/CustomUi/ReuseableTable';
import AssignJobModal from '@/Components/Schedule/AssignJobModal';
import RequestDetail from '@/Components/Requests/RequestDetail';
import EmergencyBanner from '@/Components/ui/CustomUi/EmergencyBanner';
import SpinLoader from '@/Components/ui/CustomUi/SpinLoader';
import { Eye } from 'lucide-react';
import { IRequestData } from '@/types/requests.type';
import { cn } from '@/lib/utils';
// TODO: wire to useGetRequestsQuery once the endpoint exists.
// import { useGetRequestsQuery, useUpdateRequestMutation } from '@/redux/features/requests/requestsApi';
// import tryCatchWrapper from '@/utils/tryCatchWrapper';

const DUMMY_REQUESTS: IRequestData[] = [
  {
    id: 1,
    customer: 'Miramar Hotel',
    pool: 'Main Pool',
    type: 'Equipment broken',
    urgency: 'urgent',
    age: '2 days',
    status: 'New',
    customerNote: "The pump is making a grinding noise and isn't pulling water. Could someone come look at it?",
    photos: ['Photo 1', 'Photo 2', 'Photo 3'],
  },
  {
    id: 2,
    customer: 'Ana Torres',
    pool: 'Family Pool',
    type: 'Water problem',
    urgency: 'normal',
    age: '4 hours',
    status: 'New',
    customerNote: 'The water has turned cloudy over the weekend. Needs chemical balance check.',
    photos: ['Photo 1', 'Photo 2'],
  },
  {
    id: 3,
    customer: 'Villa Sol',
    pool: 'Garden Pool',
    type: 'Cleaning',
    urgency: 'normal',
    age: '1 day',
    status: 'New',
    customerNote: "Heavy leaves and debris after yesterday's storm.",
    photos: ['Photo 1'],
  },
  {
    id: 4,
    customer: 'José Ramírez',
    pool: 'Terrace Pool',
    type: 'General question',
    urgency: 'low',
    age: '3 hours',
    status: 'New',
    customerNote: 'Inquiring about winterization schedule and options.',
    photos: [],
  },
  {
    id: 5,
    customer: 'Residencial Las Acacias',
    pool: 'Community Pool',
    type: 'Emergency',
    urgency: 'emergency',
    age: '22 min',
    status: 'New',
    customerNote: 'Water leak detected near the main valve room. Water level dropping fast.',
    photos: ['Photo 1', 'Photo 2', 'Photo 3'],
  },
  {
    id: 6,
    customer: 'Club Náutico',
    pool: 'Training Pool',
    type: 'Equipment broken',
    urgency: 'urgent',
    age: '5 hours',
    status: 'Assigned',
    technician: 'Carlos Martínez',
    technicianAvatar: 'CM',
    scheduledFor: 'Tomorrow, 26 August · 09:00',
    assignedBy: 'Laura García',
    assignedTimeAgo: '5 hours ago',
    customerNote: "The pump is making a grinding noise and isn't pulling water. Could someone come look at it?",
    photos: ['Photo 1', 'Photo 2', 'Photo 3'],
  },
  {
    id: 7,
    customer: 'Urbanización El Bosque',
    pool: 'Olympic Pool',
    type: 'Green water',
    urgency: 'normal',
    age: '1 day',
    status: 'Assigned',
    technician: 'Javier Ruiz',
    technicianAvatar: 'JR',
    scheduledFor: 'Today, 15:30',
    assignedBy: 'Laura García',
    assignedTimeAgo: '1 day ago',
    customerNote: 'Algae bloom in the shallow section despite chlorine tabs.',
    photos: ['Photo 1', 'Photo 2'],
  },
  {
    id: 8,
    customer: 'Hotel Castellana',
    pool: 'Spa Pool',
    type: 'Cleaning',
    urgency: 'normal',
    age: '1 day',
    status: 'In progress',
    technician: 'Carlos Martínez',
    technicianAvatar: 'CM',
    startedAt: 'Today, 10:15 · 45 minutes ago',
    customerNote: 'Regular scheduled cleaning requested.',
    photos: ['Photo 1', 'Photo 2', 'Photo 3'],
  },
  {
    id: 9,
    customer: 'Isabel Castro',
    pool: 'Villa Sol Pool',
    type: 'Equipment broken',
    urgency: 'urgent',
    age: '3 days',
    status: 'Done',
    technician: 'Carlos Martínez',
    technicianAvatar: 'CM',
    completedBy: 'Carlos Martínez',
    visitSummary: 'Arrived 09:30 · Left 10:15 · 45 minutes',
    whatWasDone: 'Pump bearing replaced. Tested and running quietly.',
    customerNote: 'The pump stopped working entirely. Water not circulating.',
    photos: ['Photo 1', 'Photo 2', 'Photo 3'],
  },
];

export default function RequestsPage() {
  // TODO: wire to useGetRequestsQuery once the endpoint exists.
  // const { data, isFetching } = useGetRequestsQuery();
  // const [updateRequest] = useUpdateRequestMutation();
  const isFetching = false;

  const [requestsList, setRequestsList] = useState<IRequestData[]>(DUMMY_REQUESTS);
  const [tab, setTab] = useState<'New' | 'Assigned' | 'In progress' | 'Done'>('New');
  const [search, setSearch] = useState('');
  const [viewing, setViewing] = useState<IRequestData | null>(null);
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
    if (!assignJob) return;
    setRequestsList((prev) =>
      prev.map((r) =>
        r.id === assignJob.request.id
          ? {
            ...r,
            status: 'Assigned' as const,
            technician: 'Carlos Martínez',
            technicianAvatar: 'CM',
            scheduledFor: 'Today, 14:00',
            assignedBy: 'Laura García',
            assignedTimeAgo: 'Just now',
          }
          : r
      )
    );
    if (viewing && viewing.id === assignJob.request.id) {
      setViewing((prev) =>
        prev
          ? {
            ...prev,
            status: 'Assigned' as const,
            technician: 'Carlos Martínez',
            technicianAvatar: 'CM',
            scheduledFor: 'Today, 14:00',
            assignedBy: 'Laura García',
            assignedTimeAgo: 'Just now',
          }
          : null
      );
    }
  };

  const handleReassign = (requestId: number | string, newTech: string) => {
    setRequestsList((prev) =>
      prev.map((r) =>
        r.id === requestId
          ? {
            ...r,
            technician: newTech,
            technicianAvatar: newTech
              .split(' ')
              .map((n) => n[0])
              .join(''),
          }
          : r
      )
    );
    if (viewing && viewing.id === requestId) {
      setViewing((prev) =>
        prev
          ? {
            ...prev,
            technician: newTech,
            technicianAvatar: newTech
              .split(' ')
              .map((n) => n[0])
              .join(''),
          }
          : null
      );
    }
  };

  const handleCancelAssignment = (requestId: number | string) => {
    setRequestsList((prev) =>
      prev.map((r) =>
        r.id === requestId
          ? {
            ...r,
            status: 'New' as const,
            technician: undefined,
            technicianAvatar: undefined,
          }
          : r
      )
    );
    if (viewing && viewing.id === requestId) {
      setViewing((prev) =>
        prev
          ? {
            ...prev,
            status: 'New' as const,
            technician: undefined,
            technicianAvatar: undefined,
          }
          : null
      );
    }
  };

  const filtered = requestsList
    .filter((r) => r.status === tab)
    .filter(
      (r) =>
        search === '' ||
        r.customer.toLowerCase().includes(search.toLowerCase()) ||
        r.type.toLowerCase().includes(search.toLowerCase()) ||
        r.pool.toLowerCase().includes(search.toLowerCase())
    );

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
                onClick={() => setViewing(row)}
                className="flex items-center justify-center rounded-lg cursor-pointer hover:bg-[#EAEAE8] transition-colors w-8 h-8 bg-[#F4F4F2] text-[#3A3B40]"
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

      {/* Main Content Area */}
      {viewing ? (
        <div className="p-10">
          <RequestDetail
            request={viewing}
            onBack={() => setViewing(null)}
            onAssign={handleOpenAssign}
            onReassign={handleReassign}
            onCancelAssignment={handleCancelAssignment}
          />
        </div>
      ) : (
        <PageWraper title="Requests" description="Things customers have asked for">
          {isFetching ? (
            <div className="py-20 flex justify-center">
              <SpinLoader />
            </div>
          ) : (
            <div className="flex flex-col gap-6">
              {/* Underline Tabs matching design */}
              <div className="flex items-center gap-6 border-b border-[#E8E8E4]">
                {tabLabels.map((t) => {
                  const isActive = tab === t;
                  const count = requestsList.filter((r) => r.status === t).length;
                  return (
                    <button
                      key={t}
                      onClick={() => setTab(t)}
                      className={cn(
                        'flex items-center gap-2 pb-3 text-sm font-medium transition-colors relative cursor-pointer',
                        isActive ? 'text-[#16171A]' : 'text-[#6B6D75] hover:text-[#16171A]'
                      )}
                    >
                      <span>{t}</span>
                      <span
                        className={cn(
                          'px-2 py-0.5 rounded-full text-xs font-normal',
                          isActive ? 'bg-[#F4F4F2] text-[#16171A]' : 'bg-[#F4F4F2] text-[#9A9CA3]'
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
              </div>

              {/* Search Bar */}
              <div className="max-w-md">
                <ReuseSearchInput
                  placeholder="Search requests..."
                  setSearch={setSearch}
                  setPage={() => { }}
                />
              </div>

              {/* Requests Table */}
              <div className="bg-white rounded-xl border border-[#E8E8E4] overflow-hidden">
                <ReusableTable
                  data={filtered}
                  columns={columns}
                  scroll={false}
                  headerClassName="!bg-white border-b border-[#E8E8E4]"
                  onRowClick={(row) => setViewing(row)}
                />
              </div>
            </div>
          )}
        </PageWraper>
      )}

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

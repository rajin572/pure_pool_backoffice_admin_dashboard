import ReusableTable, { Column } from '@/Components/ui/CustomUi/ReuseableTable';
import { ITechnicianDetail, ITechnicianVisitRow } from '@/types';

interface TechnicianTodayTabProps {
  detail: ITechnicianDetail;
}

const DONE_STATUSES = ['SUBMITTED', 'COMPLETED'];

export default function TechnicianTodayTab({ detail }: TechnicianTodayTabProps) {
  const visits = detail.today;

  const getStatusBadge = (status: string) => {
    if (DONE_STATUSES.includes(status)) {
      return (
        <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-[#ECFDF3] text-[#027A48]">
          Done
        </span>
      );
    }
    if (status === 'IN_PROGRESS' || status === 'EN_ROUTE') {
      return (
        <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-[#EFF8FF] text-[#175CD3]">
          In progress
        </span>
      );
    }
    return (
      <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-[#F2F4F7] text-[#667085]">
        {status}
      </span>
    );
  };

  const columns: Column<ITechnicianVisitRow>[] = [
    {
      header: 'Time',
      accessorKey: 'scheduledAt',
      headerClassName: '!text-xs !font-medium !text-[#6B6D75] !bg-white py-3.5 pl-6',
      cellClassName: 'pl-6 py-4 font-semibold text-xs text-[#1A1A1E] whitespace-nowrap',
      render: (val) => <span>{new Date(val as string).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>,
    },
    {
      header: 'Customer & Pool',
      accessorKey: 'customerId',
      headerClassName: '!text-xs !font-medium !text-[#6B6D75] !bg-white py-3.5',
      cellClassName: 'py-4',
      render: (_, row) => (
        <div>
          <p className="font-semibold text-xs text-[#1A1A1E]">{row.customerId?.name || '—'}</p>
          {row.poolId?.name && <p className="text-[11px] text-[#6B6D75]">{row.poolId.name}</p>}
        </div>
      ),
    },
    {
      header: 'Address',
      accessorKey: 'poolId',
      headerClassName: '!text-xs !font-medium !text-[#6B6D75] !bg-white py-3.5',
      cellClassName: 'py-4 text-xs text-[#6B6D75]',
      render: (_, row) => <span>{row.poolId?.propertyId?.address || '—'}</span>,
    },
    {
      header: 'Status',
      accessorKey: 'status',
      headerClassName: '!text-xs !font-medium !text-[#6B6D75] !bg-white py-3.5 pr-6',
      cellClassName: 'py-4 pr-6',
      render: (val) => getStatusBadge(val as string),
    },
  ];

  if (visits.length === 0) {
    return (
      <div className="bg-white rounded-2xl border border-[#EBEBEF] shadow-sm py-16 text-center text-sm text-[#6B6D75]">
        No visits scheduled today.
      </div>
    );
  }

  return (
    <div className="bg-white rounded-2xl border border-[#EBEBEF] shadow-sm overflow-hidden">
      <ReusableTable data={visits} columns={columns} />
    </div>
  );
}

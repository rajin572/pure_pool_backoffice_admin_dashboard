import ReusableTable, { Column } from '@/Components/ui/CustomUi/ReuseableTable';
import { ITechnicianDetail, ITechnicianVisitRow } from '@/types';

interface TechnicianRecentVisitsTabProps {
  detail: ITechnicianDetail;
}

export default function TechnicianRecentVisitsTab({ detail }: TechnicianRecentVisitsTabProps) {
  const visits = detail.recentVisits;

  const columns: Column<ITechnicianVisitRow>[] = [
    {
      header: 'Date & Time',
      accessorKey: 'scheduledAt',
      headerClassName: '!text-xs !font-medium !text-[#6B6D75] !bg-white py-3.5 pl-6',
      cellClassName: 'pl-6 py-4 font-semibold text-xs text-[#1A1A1E]',
      render: (val) => <span>{new Date(val as string).toLocaleString([], { dateStyle: 'medium', timeStyle: 'short' })}</span>,
    },
    {
      header: 'Customer',
      accessorKey: 'customerId',
      headerClassName: '!text-xs !font-medium !text-[#6B6D75] !bg-white py-3.5',
      cellClassName: 'py-4 text-xs font-medium text-[#1A1A1E]',
      render: (_, row) => <span>{row.customerId?.name || '—'}</span>,
    },
    {
      header: 'Pool',
      accessorKey: 'poolId',
      headerClassName: '!text-xs !font-medium !text-[#6B6D75] !bg-white py-3.5',
      cellClassName: 'py-4 text-xs text-[#6B6D75]',
      render: (_, row) => <span>{row.poolId?.name || '—'}</span>,
    },
    {
      header: 'Status',
      accessorKey: 'status',
      headerClassName: '!text-xs !font-medium !text-[#6B6D75] !bg-white py-3.5 pr-6',
      cellClassName: 'py-4 pr-6',
      render: () => (
        <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-[#ECFDF3] text-[#027A48]">
          Done
        </span>
      ),
    },
  ];

  if (visits.length === 0) {
    return (
      <div className="bg-white rounded-2xl border border-[#EBEBEF] shadow-sm py-16 text-center text-sm text-[#6B6D75]">
        No completed visits yet.
      </div>
    );
  }

  return (
    <div className="bg-white rounded-2xl border border-[#EBEBEF] shadow-sm overflow-hidden">
      <ReusableTable data={visits} columns={columns} />
    </div>
  );
}

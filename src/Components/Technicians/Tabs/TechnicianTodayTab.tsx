import { useNavigate } from 'react-router-dom';
import ReusableTable, { Column } from '@/Components/ui/CustomUi/ReuseableTable';
import { ITechnicianDetail, ITechnicianVisit } from '@/types';
import { Button } from '@/Components/ui/button';

interface TechnicianTodayTabProps {
  technician: ITechnicianDetail;
}

export default function TechnicianTodayTab({
  technician,
}: TechnicianTodayTabProps) {
  const navigate = useNavigate();
  const visits = technician.todayVisits || [];

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'Done':
        return (
          <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-[#ECFDF3] text-[#027A48]">
            Done
          </span>
        );
      case 'In progress':
        return (
          <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-[#EFF8FF] text-[#175CD3]">
            In progress
          </span>
        );
      case 'Pending':
        return (
          <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-[#F2F4F7] text-[#667085]">
            Pending
          </span>
        );
      default:
        return <span className="text-xs text-[#6B6D75]">{status}</span>;
    }
  };

  const columns: Column<ITechnicianVisit>[] = [
    {
      header: 'Time',
      accessorKey: 'time',
      headerClassName: '!text-xs !font-medium !text-[#6B6D75] !bg-white py-3.5 pl-6',
      cellClassName: 'pl-6 py-4 font-semibold text-xs text-[#1A1A1E] whitespace-nowrap',
    },
    {
      header: 'Customer & Pool',
      accessorKey: 'customer',
      headerClassName: '!text-xs !font-medium !text-[#6B6D75] !bg-white py-3.5',
      cellClassName: 'py-4',
      render: (_, row) => (
        <div>
          <p className="font-semibold text-xs text-[#1A1A1E]">{row.customer}</p>
          {row.poolType && (
            <p className="text-[11px] text-[#6B6D75]">{row.poolType}</p>
          )}
        </div>
      ),
    },
    {
      header: 'Address',
      accessorKey: 'address',
      headerClassName: '!text-xs !font-medium !text-[#6B6D75] !bg-white py-3.5',
      cellClassName: 'py-4 text-xs text-[#6B6D75]',
    },
    {
      header: 'Status',
      accessorKey: 'status',
      headerClassName: '!text-xs !font-medium !text-[#6B6D75] !bg-white py-3.5',
      cellClassName: 'py-4',
      render: (val) => getStatusBadge(val as string),
    },
    {
      header: '',
      accessorKey: 'id',
      headerClassName: '!text-xs !font-medium !text-[#6B6D75] !bg-white py-3.5 pr-6',
      cellClassName: 'py-4 pr-6 text-right',
      render: (_, row) =>
        row.visitReportId ? (
          <Button
            variant="ghost"
            size="sm"
            onClick={() => navigate(`/admin/visit-reports/${row.visitReportId}`)}
            className="text-xs text-[#1668D6] hover:bg-[#E8F1FC] h-7 px-2.5 font-medium cursor-pointer"
          >
            View report
          </Button>
        ) : null,
    },
  ];

  return (
    <div className="bg-white rounded-2xl border border-[#EBEBEF] shadow-sm overflow-hidden">
      <ReusableTable
        data={visits}
        columns={columns}
      />
    </div>
  );
}

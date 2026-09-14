import { useNavigate } from 'react-router-dom';
import ReusableTable, { Column } from '@/Components/ui/CustomUi/ReuseableTable';
import { ITechnicianDetail, ITechnicianVisit } from '@/types';
import { Button } from '@/Components/ui/button';

interface TechnicianRecentVisitsTabProps {
  technician: ITechnicianDetail;
}

export default function TechnicianRecentVisitsTab({
  technician,
}: TechnicianRecentVisitsTabProps) {
  const navigate = useNavigate();
  const visits = technician.recentVisits || [];

  const columns: Column<ITechnicianVisit>[] = [
    {
      header: 'Date & Time',
      accessorKey: 'time',
      headerClassName: '!text-xs !font-medium !text-[#6B6D75] !bg-white py-3.5 pl-6',
      cellClassName: 'pl-6 py-4 font-semibold text-xs text-[#1A1A1E]',
    },
    {
      header: 'Customer',
      accessorKey: 'customer',
      headerClassName: '!text-xs !font-medium !text-[#6B6D75] !bg-white py-3.5',
      cellClassName: 'py-4 text-xs font-medium text-[#1A1A1E]',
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
      render: () => (
        <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-[#ECFDF3] text-[#027A48]">
          Done
        </span>
      ),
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

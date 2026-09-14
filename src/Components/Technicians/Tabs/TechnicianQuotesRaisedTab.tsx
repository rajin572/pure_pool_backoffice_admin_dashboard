import ReusableTable, { Column } from '@/Components/ui/CustomUi/ReuseableTable';
import { ITechnicianDetail, ITechnicianQuote } from '@/types';

interface TechnicianQuotesRaisedTabProps {
  technician: ITechnicianDetail;
}

export default function TechnicianQuotesRaisedTab({
  technician,
}: TechnicianQuotesRaisedTabProps) {
  const quotes = technician.quotesRaised || [];

  const getOutcomeBadge = (outcome: string) => {
    switch (outcome) {
      case 'Being priced':
        return (
          <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-[#F2F4F7] text-[#344054]">
            Being priced
          </span>
        );
      case 'Sent to customer':
        return (
          <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-[#EFF8FF] text-[#175CD3]">
            Sent to customer
          </span>
        );
      case 'Accepted':
        return (
          <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-[#ECFDF3] text-[#027A48]">
            Accepted
          </span>
        );
      case 'Turned down':
        return (
          <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-[#FEF3F2] text-[#B42318]">
            Turned down
          </span>
        );
      default:
        return <span className="text-xs text-[#6B6D75]">{outcome}</span>;
    }
  };

  const columns: Column<ITechnicianQuote>[] = [
    {
      header: "What's needed",
      accessorKey: 'whatsNeeded',
      headerClassName: '!text-xs !font-medium !text-[#6B6D75] !bg-white py-3.5 pl-6',
      cellClassName: 'pl-6 py-4 font-semibold text-xs text-[#1A1A1E]',
    },
    {
      header: 'Customer',
      accessorKey: 'customer',
      headerClassName: '!text-xs !font-medium !text-[#6B6D75] !bg-white py-3.5',
      cellClassName: 'py-4 text-xs text-[#6B6D75]',
    },
    {
      header: 'Raised',
      accessorKey: 'raisedDate',
      headerClassName: '!text-xs !font-medium !text-[#6B6D75] !bg-white py-3.5',
      cellClassName: 'py-4 text-xs text-[#6B6D75]',
    },
    {
      header: 'Outcome',
      accessorKey: 'outcome',
      headerClassName: '!text-xs !font-medium !text-[#6B6D75] !bg-white py-3.5 pr-6',
      cellClassName: 'py-4 pr-6',
      render: (val) => getOutcomeBadge(val as string),
    },
  ];

  return (
    <div className="bg-white rounded-2xl border border-[#EBEBEF] shadow-sm overflow-hidden">
      <ReusableTable
        data={quotes}
        columns={columns}
      />
    </div>
  );
}

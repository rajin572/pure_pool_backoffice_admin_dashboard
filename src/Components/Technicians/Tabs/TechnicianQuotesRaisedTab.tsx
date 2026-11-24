import ReusableTable, { Column } from '@/Components/ui/CustomUi/ReuseableTable';
import { ITechnicianDetail, ITechnicianQuoteRow } from '@/types';

interface TechnicianQuotesRaisedTabProps {
  detail: ITechnicianDetail;
}

const OUTCOME_BADGE: Record<string, string> = {
  TO_PRICE: 'bg-[#F2F4F7] text-[#344054]',
  DRAFT: 'bg-[#F2F4F7] text-[#344054]',
  SENT: 'bg-[#EFF8FF] text-[#175CD3]',
  ACCEPTED: 'bg-[#ECFDF3] text-[#027A48]',
  DECLINED: 'bg-[#FEF3F2] text-[#B42318]',
  EXPIRED: 'bg-[#FEF3F2] text-[#B42318]',
  CANCELLED: 'bg-[#FEF3F2] text-[#B42318]',
};

const OUTCOME_LABEL: Record<string, string> = {
  TO_PRICE: 'Being priced',
  DRAFT: 'Draft',
  SENT: 'Sent to customer',
  ACCEPTED: 'Accepted',
  DECLINED: 'Turned down',
  EXPIRED: 'Expired',
  CANCELLED: 'Cancelled',
};

export default function TechnicianQuotesRaisedTab({ detail }: TechnicianQuotesRaisedTabProps) {
  const quotes = detail.quotesRaised;

  const columns: Column<ITechnicianQuoteRow>[] = [
    {
      header: "What's needed",
      accessorKey: 'title',
      headerClassName: '!text-xs !font-medium !text-[#6B6D75] !bg-white py-3.5 pl-6',
      cellClassName: 'pl-6 py-4 font-semibold text-xs text-[#1A1A1E]',
      render: (val) => <span>{val || '—'}</span>,
    },
    {
      header: 'Pool',
      accessorKey: 'poolId',
      headerClassName: '!text-xs !font-medium !text-[#6B6D75] !bg-white py-3.5',
      cellClassName: 'py-4 text-xs text-[#6B6D75]',
      render: (_, row) => <span>{row.poolId?.name || '—'}</span>,
    },
    {
      header: 'Raised',
      accessorKey: 'createdAt',
      headerClassName: '!text-xs !font-medium !text-[#6B6D75] !bg-white py-3.5',
      cellClassName: 'py-4 text-xs text-[#6B6D75]',
      render: (val) => <span>{new Date(val as string).toLocaleDateString()}</span>,
    },
    {
      header: 'Outcome',
      accessorKey: 'status',
      headerClassName: '!text-xs !font-medium !text-[#6B6D75] !bg-white py-3.5 pr-6',
      cellClassName: 'py-4 pr-6',
      render: (val) => {
        const status = String(val);
        return (
          <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${OUTCOME_BADGE[status] || 'bg-[#F2F4F7] text-[#344054]'}`}>
            {OUTCOME_LABEL[status] || status}
          </span>
        );
      },
    },
  ];

  if (quotes.length === 0) {
    return (
      <div className="bg-white rounded-2xl border border-[#EBEBEF] shadow-sm py-16 text-center text-sm text-[#6B6D75]">
        No quotes raised yet.
      </div>
    );
  }

  return (
    <div className="bg-white rounded-2xl border border-[#EBEBEF] shadow-sm overflow-hidden">
      <ReusableTable data={quotes} columns={columns} />
    </div>
  );
}

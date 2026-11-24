import { useState } from 'react';
import { ICustomerDetail, ICustomerContract } from '@/types';
import ReusableTable, { Column } from '@/Components/ui/CustomUi/ReuseableTable';
import Tag from '@/Components/ui/CustomUi/ReuseTag';
import { cn } from '@/lib/utils';

interface Props {
  detail: ICustomerDetail;
}

export default function CustomerContractsTab({ detail }: Props) {
  const { contracts } = detail;
  const [currentPage, setCurrentPage] = useState(1);
  const limit = 10;

  const columns: Column<ICustomerContract>[] = [
    {
      header: 'Reference',
      accessorKey: 'number',
      headerClassName: '!text-xs !font-medium !text-[#6B6D75] !bg-white py-3.5 pl-6',
      cellClassName: 'pl-6 py-4 text-xs font-semibold text-[#1668D6]',
      render: (val) => <span>{val || '—'}</span>,
    },
    {
      header: 'Type',
      accessorKey: 'kind',
      headerClassName: '!text-xs !font-medium !text-[#6B6D75] !bg-white py-3.5',
      cellClassName: 'py-4 text-xs text-[#1A1A1E]',
      render: (val) => <span>{val === 'INSTALLATION' ? 'Installation' : 'Maintenance'}</span>,
    },
    {
      header: 'Started',
      accessorKey: 'startsAt',
      headerClassName: '!text-xs !font-medium !text-[#6B6D75] !bg-white py-3.5',
      cellClassName: 'py-4 text-xs text-[#6B6D75]',
      render: (val) => <span>{val ? new Date(val as string).toLocaleDateString() : '—'}</span>,
    },
    {
      header: 'Expires',
      accessorKey: 'endsAt',
      headerClassName: '!text-xs !font-medium !text-[#6B6D75] !bg-white py-3.5',
      cellClassName: 'py-4 text-xs text-[#6B6D75]',
      render: (val) => <span>{val ? new Date(val as string).toLocaleDateString() : '—'}</span>,
    },
    {
      header: 'Status',
      accessorKey: 'status',
      headerClassName: '!text-xs !font-medium !text-[#6B6D75] !bg-white py-3.5 pr-6',
      cellClassName: 'py-4 pr-6 text-xs',
      render: (val) => (
        <Tag
          className={cn(
            'font-medium text-xs rounded-full px-2.5 py-0.5 border-0',
            val === 'ACTIVE' ? 'bg-[#E8F8F0] text-[#0F9F6E]' : 'bg-[#F2F4F7] text-[#344054]'
          )}
        >
          {String(val)}
        </Tag>
      ),
    },
  ];

  if (contracts.length === 0) {
    return <div className="py-16 text-center text-sm text-[#6B6D75]">No contracts yet.</div>;
  }

  return (
    <div className="bg-white rounded-xl border border-[#E2E4E9] overflow-hidden shadow-xs">
      <ReusableTable
        data={contracts}
        columns={columns}
        pagination={contracts.length > limit}
        currentPage={currentPage}
        setCurrentPage={setCurrentPage}
        limit={limit}
        total={contracts.length}
      />
    </div>
  );
}

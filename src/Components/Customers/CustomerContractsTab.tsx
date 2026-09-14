import { useState } from 'react';
import { ICustomerDetail, ICustomerContract } from '@/types';
import ReusableTable, { Column } from '@/Components/ui/CustomUi/ReuseableTable';
import Tag from '@/Components/ui/CustomUi/ReuseTag';

interface Props {
  customer: ICustomerDetail;
}

export default function CustomerContractsTab({ customer }: Props) {
  const [currentPage, setCurrentPage] = useState(1);
  const limit = 10;

  const columns: Column<ICustomerContract>[] = [
    {
      header: 'Reference',
      accessorKey: 'reference',
      headerClassName: '!text-xs !font-medium !text-[#6B6D75] !bg-white py-3.5 pl-6',
      cellClassName: 'pl-6 py-4 text-xs font-semibold text-[#1668D6]',
      render: (val) => <span>{val}</span>,
    },
    {
      header: 'Type',
      accessorKey: 'type',
      headerClassName: '!text-xs !font-medium !text-[#6B6D75] !bg-white py-3.5',
      cellClassName: 'py-4 text-xs text-[#1A1A1E]',
      render: (val) => <span>{val}</span>,
    },
    {
      header: 'Started',
      accessorKey: 'started',
      headerClassName: '!text-xs !font-medium !text-[#6B6D75] !bg-white py-3.5',
      cellClassName: 'py-4 text-xs text-[#6B6D75]',
      render: (val) => <span>{val}</span>,
    },
    {
      header: 'Expires',
      accessorKey: 'expires',
      headerClassName: '!text-xs !font-medium !text-[#6B6D75] !bg-white py-3.5',
      cellClassName: 'py-4 text-xs text-[#6B6D75]',
      render: (val) => <span>{val}</span>,
    },
    {
      header: 'Status',
      accessorKey: 'status',
      headerClassName: '!text-xs !font-medium !text-[#6B6D75] !bg-white py-3.5 pr-6',
      cellClassName: 'py-4 pr-6 text-xs',
      render: (val) => (
        <Tag className="bg-[#E8F8F0] text-[#0F9F6E] font-medium text-xs rounded-full px-2.5 py-0.5 border-0">
          {val}
        </Tag>
      ),
    },
  ];

  return (
    <div className="bg-white rounded-xl border border-[#E2E4E9] overflow-hidden shadow-xs">
      <ReusableTable
        data={customer.contracts}
        columns={columns}
        pagination={customer.contracts.length > limit}
        currentPage={currentPage}
        setCurrentPage={setCurrentPage}
        limit={limit}
        total={customer.contracts.length}
      />
    </div>
  );
}


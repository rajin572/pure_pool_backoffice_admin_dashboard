import { useState } from 'react';
import { ICustomerDetail, ICustomerVisit } from '@/types';
import ReusableTable, { Column } from '@/Components/ui/CustomUi/ReuseableTable';
import Tag from '@/Components/ui/CustomUi/ReuseTag';
import { Eye, Search } from 'lucide-react';

interface Props {
  customer: ICustomerDetail;
}

export default function CustomerVisitsTab({ customer }: Props) {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedPool, setSelectedPool] = useState('All pools');
  const [currentPage, setCurrentPage] = useState(1);
  const limit = 10;

  const poolNames = ['All pools', ...Array.from(new Set(customer.pools.map((p) => p.name)))];

  const filteredVisits = customer.visits.filter((v) => {
    const matchSearch =
      v.pool.toLowerCase().includes(searchTerm.toLowerCase()) ||
      v.technician.toLowerCase().includes(searchTerm.toLowerCase()) ||
      v.date.includes(searchTerm);
    const matchPool = selectedPool === 'All pools' || v.pool === selectedPool;
    return matchSearch && matchPool;
  });

  const columns: Column<ICustomerVisit>[] = [
    {
      header: 'Date',
      accessorKey: 'date',
      headerClassName: '!text-xs !font-medium !text-[#6B6D75] !bg-white py-3.5 pl-6',
      cellClassName: 'pl-6 py-4 text-xs font-semibold text-[#1A1A1E]',
      render: (val) => <span>{val}</span>,
    },
    {
      header: 'Pool',
      accessorKey: 'pool',
      headerClassName: '!text-xs !font-medium !text-[#6B6D75] !bg-white py-3.5',
      cellClassName: 'py-4 text-xs text-[#6B6D75]',
      render: (val) => <span>{val}</span>,
    },
    {
      header: 'Technician',
      accessorKey: 'technician',
      headerClassName: '!text-xs !font-medium !text-[#6B6D75] !bg-white py-3.5',
      cellClassName: 'py-4 text-xs text-[#1A1A1E]',
      render: (val) => <span>{val}</span>,
    },
    {
      header: 'Duration',
      accessorKey: 'duration',
      headerClassName: '!text-xs !font-medium !text-[#6B6D75] !bg-white py-3.5',
      cellClassName: 'py-4 text-xs text-[#6B6D75]',
      render: (val) => <span>{val}</span>,
    },
    {
      header: 'pH',
      accessorKey: 'pH',
      headerClassName: '!text-xs !font-medium !text-[#6B6D75] !bg-white py-3.5',
      cellClassName: 'py-4 text-xs font-medium',
      render: (val) => {
        const num = parseFloat(String(val));
        const isAbnormal = num > 7.6 || num < 7.2;
        return (
          <span className={isAbnormal ? 'text-[#B54708] font-bold' : 'text-[#1A1A1E]'}>
            {val}
          </span>
        );
      },
    },
    {
      header: 'Chlorine',
      accessorKey: 'chlorine',
      headerClassName: '!text-xs !font-medium !text-[#6B6D75] !bg-white py-3.5',
      cellClassName: 'py-4 text-xs font-medium',
      render: (val) => {
        const isAbnormal = String(val).startsWith('0.2');
        return (
          <span className={isAbnormal ? 'text-[#B54708] font-bold' : 'text-[#1A1A1E]'}>
            {val}
          </span>
        );
      },
    },
    {
      header: 'Status',
      accessorKey: 'status',
      headerClassName: '!text-xs !font-medium !text-[#6B6D75] !bg-white py-3.5',
      cellClassName: 'py-4 text-xs',
      render: (val) => {
        if (val === 'To check') {
          return (
            <Tag className="bg-[#FFF4E5] text-[#B54708] font-medium text-xs rounded-full px-2.5 py-0.5 border-0">
              To check
            </Tag>
          );
        }
        return (
          <Tag className="bg-[#E8F8F0] text-[#0F9F6E] font-medium text-xs rounded-full px-2.5 py-0.5 border-0">
            Checked
          </Tag>
        );
      },
    },
    {
      header: '',
      accessorKey: 'id',
      headerClassName: '!bg-white py-3.5 pr-6',
      cellClassName: 'py-4 pr-6 text-right',
      render: () => (
        <button
          type="button"
          className="text-[#8C8E96] hover:text-[#1668D6] p-1.5 rounded-md hover:bg-gray-100 transition-colors cursor-pointer"
          title="View Visit Report"
        >
          <Eye className="size-4" />
        </button>
      ),
    },
  ];

  return (
    <div className="space-y-4">
      {/* Filter Bar */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
        <div className="relative flex-1 max-w-sm">
          <Search className="absolute left-3 top-2.5 size-4 text-[#8C8E96]" />
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Search visits..."
            className="w-full pl-9 pr-3 py-2 text-xs border border-[#E2E4E9] rounded-lg focus:outline-none focus:border-[#1668D6] bg-white"
          />
        </div>

        <div>
          <select
            value={selectedPool}
            onChange={(e) => setSelectedPool(e.target.value)}
            className="w-full sm:w-auto px-3 py-2 text-xs border border-[#E2E4E9] rounded-lg focus:outline-none focus:border-[#1668D6] bg-white text-[#1A1A1E]"
          >
            {poolNames.map((p) => (
              <option key={p} value={p}>
                {p}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Visits Table */}
      <div className="bg-white rounded-xl border border-[#E2E4E9] overflow-hidden shadow-xs">
        <ReusableTable
          data={filteredVisits}
          columns={columns}
          pagination={filteredVisits.length > limit}
          currentPage={currentPage}
          setCurrentPage={setCurrentPage}
          limit={limit}
          total={filteredVisits.length}
        />
      </div>
    </div>
  );
}

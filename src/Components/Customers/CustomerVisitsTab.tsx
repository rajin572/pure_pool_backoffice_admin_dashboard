import { useState } from 'react';
import { ICustomerDetail, ICustomerVisit } from '@/types';
import ReusableTable, { Column } from '@/Components/ui/CustomUi/ReuseableTable';
import Tag from '@/Components/ui/CustomUi/ReuseTag';
import { Search } from 'lucide-react';

interface Props {
  detail: ICustomerDetail;
}

export default function CustomerVisitsTab({ detail }: Props) {
  const { visits, pools } = detail;
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedPool, setSelectedPool] = useState('All pools');
  const [currentPage, setCurrentPage] = useState(1);
  const limit = 10;

  const poolName = (v: ICustomerVisit) =>
    (v.poolId && typeof v.poolId === 'object' ? v.poolId.name : pools.find((p) => p._id === v.poolId)?.name) || '—';

  const poolNames = ['All pools', ...Array.from(new Set(pools.map((p) => p.name)))];

  const filteredVisits = visits.filter((v) => {
    const name = poolName(v);
    const matchSearch =
      name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (v.technicianId?.name || '').toLowerCase().includes(searchTerm.toLowerCase());
    const matchPool = selectedPool === 'All pools' || name === selectedPool;
    return matchSearch && matchPool;
  });

  const columns: Column<ICustomerVisit>[] = [
    {
      header: 'Date',
      accessorKey: 'scheduledAt',
      headerClassName: '!text-xs !font-medium !text-[#6B6D75] !bg-white py-3.5 pl-6',
      cellClassName: 'pl-6 py-4 text-xs font-semibold text-[#1A1A1E]',
      render: (val) => <span>{new Date(val as string).toLocaleDateString()}</span>,
    },
    {
      header: 'Pool',
      accessorKey: 'poolId',
      headerClassName: '!text-xs !font-medium !text-[#6B6D75] !bg-white py-3.5',
      cellClassName: 'py-4 text-xs text-[#6B6D75]',
      render: (_, row) => <span>{poolName(row)}</span>,
    },
    {
      header: 'Technician',
      accessorKey: 'technicianId',
      headerClassName: '!text-xs !font-medium !text-[#6B6D75] !bg-white py-3.5',
      cellClassName: 'py-4 text-xs text-[#1A1A1E]',
      render: (_, row) => <span>{row.technicianId?.name || '—'}</span>,
    },
    {
      header: 'Duration',
      accessorKey: 'report',
      headerClassName: '!text-xs !font-medium !text-[#6B6D75] !bg-white py-3.5',
      cellClassName: 'py-4 text-xs text-[#6B6D75]',
      render: (_, row) => <span>{row.report?.durationMinutes ? `${row.report.durationMinutes}m` : '—'}</span>,
    },
    {
      header: 'pH',
      accessorKey: 'report',
      headerClassName: '!text-xs !font-medium !text-[#6B6D75] !bg-white py-3.5',
      cellClassName: 'py-4 text-xs font-medium',
      render: (_, row) => {
        const ph = row.report?.ph;
        const isAbnormal = typeof ph === 'number' && (ph > 7.6 || ph < 7.2);
        return <span className={isAbnormal ? 'text-[#B54708] font-bold' : 'text-[#1A1A1E]'}>{ph ?? '—'}</span>;
      },
    },
    {
      header: 'Chlorine',
      accessorKey: 'report',
      headerClassName: '!text-xs !font-medium !text-[#6B6D75] !bg-white py-3.5',
      cellClassName: 'py-4 text-xs font-medium',
      render: (_, row) => <span className="text-[#1A1A1E]">{row.report?.chlorine ?? '—'}</span>,
    },
    {
      header: 'Status',
      accessorKey: 'status',
      headerClassName: '!text-xs !font-medium !text-[#6B6D75] !bg-white py-3.5',
      cellClassName: 'py-4 text-xs',
      render: (val) => {
        if (val === 'SUBMITTED') {
          return (
            <Tag className="bg-[#FFF4E5] text-[#B54708] font-medium text-xs rounded-full px-2.5 py-0.5 border-0">
              Submitted
            </Tag>
          );
        }
        return (
          <Tag className="bg-[#E8F8F0] text-[#0F9F6E] font-medium text-xs rounded-full px-2.5 py-0.5 border-0">
            {String(val)}
          </Tag>
        );
      },
    },
  ];

  return (
    <div className="space-y-4">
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

      {filteredVisits.length === 0 ? (
        <div className="py-16 text-center text-sm text-[#6B6D75]">No visits recorded yet.</div>
      ) : (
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
      )}
    </div>
  );
}

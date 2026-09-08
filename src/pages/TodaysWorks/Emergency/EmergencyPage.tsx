import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import PageWraper from '@/Components/ui/CustomUi/PageWraper';
import ReuseTabs, { ReuseTabOption } from '@/Components/ui/CustomUi/ReuseTabs';
import ReusableTable, { Column } from '@/Components/ui/CustomUi/ReuseableTable';
import ReuseSearchInput from '@/Components/ui/CustomUi/ReuseForm/ReuseSearchInput';
import Tag from '@/Components/ui/CustomUi/ReuseTag';
import { Eye } from 'lucide-react';
// TODO: wire to useGetProblemsQuery once the endpoint exists.
// import { useGetProblemsQuery } from '@/redux/features/emergency/emergencyApi';
import SpinLoader from '@/Components/ui/CustomUi/SpinLoader';

export interface Problem {
  id: number | string;
  severity: string;
  description: string;
  pool: string;
  customer: string;
  reporter: string;
  age: string;
  status: string;
}

const DUMMY_PROBLEMS: Problem[] = [
  { id: 1, severity: 'Emergency', description: 'Water leak — pipe burst near pump room', pool: 'Los Olivos Pool', customer: 'Residencial Los Olivos', reporter: 'Carlos Martínez', age: '22 min', status: 'Emergencies' },
  { id: 2, severity: 'High', description: 'Pump bearing failure — will seize within weeks', pool: 'Main Pool', customer: 'Miramar Hotel', reporter: 'Carlos Martínez', age: '2 days', status: 'Open' },
  { id: 3, severity: 'Medium', description: 'Persistent green water despite chemical treatment', pool: 'Family Pool', customer: 'Ana Torres', reporter: 'Javier Ruiz', age: '4 days', status: 'Open' },
  { id: 4, severity: 'Medium', description: 'Heater not reaching target temperature', pool: 'Spa Pool', customer: 'Hotel Castellana', reporter: 'Elena Torres', age: '6 hours', status: 'Open' },
  { id: 5, severity: 'Low', description: 'Cracked tile on pool edge — not urgent', pool: 'Terrace Pool', customer: 'Pedro Sánchez', reporter: 'David Navarro', age: '1 week', status: 'Open' },
  { id: 6, severity: 'High', description: 'Chemical dosing system not working', pool: 'Community Pool', customer: 'Club Deportivo Sur', reporter: 'Javier Ruiz', age: '3 hours', status: 'Being handled' },
  { id: 7, severity: 'Medium', description: 'Loose ladder railing on pool steps', pool: 'Garden Pool', customer: 'Carmen Ruiz', reporter: 'Carlos Martínez', age: '5 days', status: 'Sorted' },
];

function parseAgeDays(age: string): number {
  const m = age.match(/(\d+)\s*(min|hour|day|week)/);
  if (!m) return 0;
  const n = parseInt(m[1]);
  const u = m[2];
  if (u === 'min' || u === 'hour') return 0;
  if (u === 'day') return n;
  if (u === 'week') return n * 7;
  return 0;
}

function ageColor(age: string) {
  const d = parseAgeDays(age);
  if (d >= 14) return '#ef4444'; // Tailwind red-500 equivalent
  if (d >= 7) return '#f59e0b'; // Tailwind amber-500
  if (d >= 1) return '#f59e0b';
  return '#16171A'; // text-base-color equivalent
}

export default function EmergencyPage() {
  const [tab, setTab] = useState('Emergencies');
  const [search, setSearch] = useState('');
  const navigate = useNavigate();
  const [currentPage, setCurrentPage] = useState(1);
  const limit = 10;

  // Integrated RTK Query hook
  // const { data: problemsRes, isFetching } = useGetProblemsQuery({ 
  //   page: currentPage, 
  //   limit, 
  //   searchTerm: search.length > 0 ? search : undefined 
  // }, { refetchOnMountOrArgChange: true });
  
  const isFetching = false;
  const problemsRes = null;

  const problemsData = problemsRes ?? DUMMY_PROBLEMS;
  const total = problemsData.length;

  const tabKeys = ['Emergencies', 'Open', 'Being handled', 'Sorted'];

  const filtered = problemsData
    .filter((p) => p.status === tab)
    .filter((p) => search === '' || p.description.toLowerCase().includes(search.toLowerCase()) || p.customer.toLowerCase().includes(search.toLowerCase()));

  const tabOptions: ReuseTabOption[] = tabKeys.map(k => ({
    label: k,
    value: k,
    badge: problemsData.filter((p) => p.status === k).length
  }));

  const columns: Column<Problem>[] = [
    {
      header: 'Severity',
      accessorKey: 'severity',
      cellClassName: 'font-medium',
      render: (val: string) => {
        if (val === 'Emergency') return <span className="text-red-500">Emergency</span>;
        if (val === 'High') return <span className="text-amber-500">High</span>;
        if (val === 'Medium') return <span className="text-gray-500">Medium</span>;
        if (val === 'Low') return <span className="text-gray-500">Low</span>;
        return <span>{val}</span>;
      }
    },
    {
      header: "What's wrong",
      accessorKey: 'description',
      cellClassName: 'text-sm text-base-color max-w-[240px]',
    },
    {
      header: 'Pool',
      accessorKey: 'pool',
      cellClassName: 'text-sm text-secondbase-color',
    },
    {
      header: 'Customer',
      accessorKey: 'customer',
      cellClassName: 'text-sm text-base-color',
    },
    {
      header: 'Reported by',
      accessorKey: 'reporter',
      cellClassName: 'text-sm text-secondbase-color',
    },
    {
      header: 'How long ago',
      accessorKey: 'age',
      render: (val: string) => <span className="text-sm tabular-nums" style={{ color: ageColor(val) }}>{val} ago</span>
    },
    {
      header: 'Status',
      accessorKey: 'status',
      render: (val: string) => (
        <Tag theme={val === 'Sorted' ? 'success' : val === 'Being handled' ? 'blue' : val === 'Emergencies' ? 'error' : 'warning'}>
          {val}
        </Tag>
      )
    },
    {
      header: '',
      accessorKey: 'id',
      render: (_, row) => (
        <div className="flex items-center justify-end gap-2" onClick={(e) => e.stopPropagation()}>
          <button onClick={() => navigate(`/admin/emergency/${row.id}`)} className="p-2 rounded-lg hover:bg-gray-100 cursor-pointer text-gray-500">
            <Eye className="w-4 h-4" />
          </button>
        </div>
      )
    }
  ];

  return (
    <>
      {/* Global Alert Banner */}
      <div className="bg-[#D6493C] text-white px-8 py-3 flex items-center justify-between">
        <div className="flex items-center gap-3">
            <div className="w-5 h-5 rounded-full bg-white/20 flex items-center justify-center text-xs font-bold">!</div>
            <span className="font-medium text-sm">Emergency at Los Olivos Pool — reported 22 minutes ago</span>
        </div>
        <button onClick={() => navigate(`/admin/emergency/1`)} className="bg-white/20 hover:bg-white/30 transition-colors px-4 py-1.5 rounded-md text-sm font-medium cursor-pointer">
          View
        </button>
      </div>

      <PageWraper title="Emergency" description="Issues your technicians have reported" className="pt-8">
        <div className="flex flex-col gap-6">
          <div className="flex flex-col gap-5">
            <ReuseTabs options={tabOptions} value={tab} onChange={setTab} />
            
            <div className="w-full md:w-80">
              <ReuseSearchInput 
                placeholder="Search problems..." 
                setSearch={setSearch} 
                setPage={setCurrentPage} 
              />
            </div>
          </div>
          
          <div className="bg-white rounded-xl border border-[#E8E8E4] overflow-hidden">
            {isFetching ? (
              <div className="flex justify-center items-center py-12"><SpinLoader /></div>
            ) : (
              <ReusableTable 
                data={filtered} 
                columns={columns} 
                onRowClick={(row) => navigate(`/admin/emergency/${row.id}`)}
                pagination
                currentPage={currentPage}
                setCurrentPage={setCurrentPage}
                limit={limit}
                total={total}
                rowClassName={(row) => row.severity === 'Emergency' ? 'bg-[#FDECEC] border-l-4 border-l-red-500' : ''}
              />
            )}
          </div>
        </div>
      </PageWraper>
    </>
  );
}

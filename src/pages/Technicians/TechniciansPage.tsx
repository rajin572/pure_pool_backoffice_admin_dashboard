import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import PageWraper from '@/Components/ui/CustomUi/PageWraper';
import ReuseSearchInput from '@/Components/ui/CustomUi/ReuseForm/ReuseSearchInput';
import ReusableTable, { Column } from '@/Components/ui/CustomUi/ReuseableTable';
import SpinLoader from '@/Components/ui/CustomUi/SpinLoader';
import { Button } from '@/Components/ui/button';
import { Eye, Plus } from 'lucide-react';
import { ITechnicianProfile } from '@/types';
import CreateTechnicianModal from '@/Components/Technicians/CreateTechnicianModal';
import ReuseFilterSelect from '@/Components/ui/CustomUi/ReuseForm/ReuseFilterSelect';
import DraggableTabsWrap from '@/Components/ui/CustomUi/DraggableTabsWrap';
import { useGetTechniciansQuery } from '@/redux/features/technicians/techniciansApi';

type TabFilter = 'working_today' | 'all';

const initialsOf = (name: string) =>
  name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase())
    .join('') || '?';

export default function TechniciansPage() {
  const navigate = useNavigate();
  const [search, setSearch] = useState('');
  const [selectedArea, setSelectedArea] = useState('All areas');
  const [activeTab, setActiveTab] = useState<TabFilter>('all');
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);

  const { data, isFetching, isError, error } = useGetTechniciansQuery(
    {
      search: search.length > 0 ? search : undefined,
      area: selectedArea !== 'All areas' ? selectedArea : undefined,
    },
    { refetchOnMountOrArgChange: true }
  );
  const all = data?.data ?? [];
  const areas = data?.meta?.areas ?? [];
  const workingTodayCount = all.filter((t) => t.workingToday).length;
  const items = activeTab === 'working_today' ? all.filter((t) => t.workingToday) : all;

  const columns: Column<ITechnicianProfile>[] = [
    {
      header: '',
      accessorKey: '_id',
      headerClassName: '!bg-white py-3.5 pl-6 w-8',
      cellClassName: 'pl-6 py-4 w-8',
      render: (_, row) => (
        <span className={`inline-block size-2 rounded-full ${row.unavailable ? 'bg-[#F79009]' : 'bg-[#12B76A]'}`} />
      ),
    },
    {
      header: 'Name',
      accessorKey: 'userId',
      headerClassName: '!text-xs !font-medium !text-[#6B6D75] !bg-white py-3.5',
      cellClassName: 'py-4',
      render: (_, row) => (
        <div className="flex items-center gap-3">
          <div className="size-7 rounded-full bg-[#E8F1FC] text-[#1668D6] font-semibold text-xs flex items-center justify-center shrink-0">
            {initialsOf(row.userId?.name || '?')}
          </div>
          <span className="font-semibold text-xs text-[#1A1A1E]">{row.userId?.name}</span>
          {row.kind === 'INSTALLER' && (
            <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[11px] font-medium bg-[#E8F1FC] text-[#1668D6]">
              Installer
            </span>
          )}
          {!row.workingToday && (
            <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[11px] font-medium bg-[#FFF4ED] text-[#B93815]">
              Off
            </span>
          )}
        </div>
      ),
    },
    {
      header: 'Area',
      accessorKey: 'area',
      headerClassName: '!text-xs !font-medium !text-[#6B6D75] !bg-white py-3.5',
      cellClassName: 'py-4 text-xs text-[#6B6D75]',
      render: (val) => <span>{val || '—'}</span>,
    },
    {
      header: 'Jobs done',
      accessorKey: 'today',
      headerClassName: '!text-xs !font-medium !text-[#6B6D75] !bg-white py-3.5',
      cellClassName: 'py-4 text-xs',
      render: (_, row) => {
        if (!row.workingToday) return <span className="text-[#6B6D75]">Not working</span>;
        return (
          <span>
            <strong className="font-semibold text-[#1A1A1E]">{row.today?.done ?? 0}</strong>{' '}
            <span className="text-[#6B6D75]">of {row.today?.total ?? 0}</span>
          </span>
        );
      },
    },
    {
      header: 'Speciality',
      accessorKey: 'specialties',
      headerClassName: '!text-xs !font-medium !text-[#6B6D75] !bg-white py-3.5',
      cellClassName: 'py-4 text-xs text-[#6B6D75]',
      render: (val) => <span>{(val as string[] | undefined)?.join(', ') || '—'}</span>,
    },
    {
      header: 'Phone',
      accessorKey: 'userId',
      headerClassName: '!text-xs !font-medium !text-[#6B6D75] !bg-white py-3.5',
      cellClassName: 'py-4 text-xs',
      render: (_, row) =>
        row.userId?.phone ? (
          <a
            href={`tel:${row.userId.phone}`}
            className="text-[#1668D6] font-medium hover:underline cursor-pointer"
            onClick={(e) => e.stopPropagation()}
          >
            {row.userId.phone}
          </a>
        ) : (
          <span className="text-[#6B6D75]">—</span>
        ),
    },
    {
      header: '',
      accessorKey: '_id',
      headerClassName: '!bg-white py-3.5 pr-6 w-12 text-right',
      cellClassName: 'py-4 pr-6 w-12 text-right',
      render: (_, row) => (
        <button
          onClick={(e) => {
            e.stopPropagation();
            navigate(`/admin/technicians/${row._id}`);
          }}
          className="p-1.5 text-[#98A2B3] hover:text-[#1668D6] hover:bg-[#F2F4F7] rounded-lg transition-colors cursor-pointer"
          title="View details"
        >
          <Eye className="size-4" />
        </button>
      ),
    },
  ];

  return (
    <div className="space-y-6">

      <PageWraper title="Technicians" description="Your team and what they're working on" className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-[#F0F0F2] w-full pb-0.5">
          <DraggableTabsWrap className="gap-6 flex-1 min-w-0">
            <button
              onClick={() => setActiveTab('working_today')}
              className={`pb-3 text-xs font-medium transition-all relative flex items-center gap-1.5 cursor-pointer shrink-0 whitespace-nowrap ${
                activeTab === 'working_today' ? 'text-[#1668D6] font-semibold' : 'text-[#6B6D75] hover:text-[#1A1A1E]'
              }`}
            >
              Working today
              <span className="text-[#8E8F96] text-[11px] font-normal">{workingTodayCount}</span>
              {activeTab === 'working_today' && (
                <span className="absolute bottom-[-1px] left-0 right-0 h-0.5 bg-[#1668D6] rounded-full" />
              )}
            </button>

            <button
              onClick={() => setActiveTab('all')}
              className={`pb-3 text-xs font-medium transition-all relative flex items-center gap-1.5 cursor-pointer shrink-0 whitespace-nowrap ${
                activeTab === 'all' ? 'text-[#1668D6] font-semibold' : 'text-[#6B6D75] hover:text-[#1A1A1E]'
              }`}
            >
              All
              <span className="text-[#8E8F96] text-[11px] font-normal">{all.length}</span>
              {activeTab === 'all' && <span className="absolute bottom-[-1px] left-0 right-0 h-0.5 bg-[#1668D6] rounded-full" />}
            </button>
          </DraggableTabsWrap>

          <div className="sm:ml-auto pb-2 shrink-0">
            <Button
              type="button"
              onClick={() => setIsCreateModalOpen(true)}
              className="bg-[#1668D6] hover:bg-[#1255B0] text-white text-xs font-medium h-9 px-4 rounded-xl flex items-center gap-1.5 shadow-sm cursor-pointer"
            >
              <Plus className="size-3.5" />
              New technician
            </Button>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <ReuseSearchInput
            placeholder="Search technicians..."
            setSearch={setSearch}
            className="w-full sm:w-72"
            inputClassName="h-10 bg-[#F4F4F6] border-0 rounded-xl text-xs text-[#1A1A1E] placeholder:text-[#9A9CA3] focus-visible:ring-0 shadow-none"
          />

          <ReuseFilterSelect
            options={[{ value: 'All areas', label: 'All areas' }, ...areas.map((area: string) => ({ value: area, label: area }))]}
            value={selectedArea}
            onChange={setSelectedArea}
            placeholder="All areas"
            triggerClassName="h-10 bg-[#F4F4F6] border-0 rounded-xl text-xs text-[#1A1A1E] font-normal min-w-[150px] shadow-none focus-visible:ring-0"
          />
        </div>

        {isFetching ? (
          <div className="py-20 flex justify-center">
            <SpinLoader />
          </div>
        ) : isError ? (
          <div className="py-20 text-center text-sm text-[#D6493C]">
            {(error as { data?: { error?: { message?: string } } })?.data?.error?.message || 'Could not load technicians.'}
          </div>
        ) : items.length === 0 ? (
          <div className="py-20 text-center text-sm text-[#6B6D75]">No technicians found.</div>
        ) : (
          <div className="bg-white rounded-2xl border border-[#EBEBEF] shadow-sm overflow-hidden">
            <ReusableTable
              data={items}
              columns={columns}
              onRowClick={(row) => navigate(`/admin/technicians/${row._id}`)}
              rowClassName={() => 'hover:bg-[#F9FAFB] cursor-pointer'}
              pagination={false}
            />
          </div>
        )}

        <CreateTechnicianModal open={isCreateModalOpen} onClose={() => setIsCreateModalOpen(false)} />
      </PageWraper>
    </div>
  );
}

import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import PageWraper from '@/Components/ui/CustomUi/PageWraper';
import ReuseSearchInput from '@/Components/ui/CustomUi/ReuseForm/ReuseSearchInput';
import ReusableTable, { Column } from '@/Components/ui/CustomUi/ReuseableTable';
import SpinLoader from '@/Components/ui/CustomUi/SpinLoader';
import EmergencyBanner from '@/Components/ui/CustomUi/EmergencyBanner';
import { Button } from '@/Components/ui/button';
import { Eye, Plus } from 'lucide-react';
import { ITechnicianListItem } from '@/types';
import { DUMMY_TECHNICIANS, TECHNICIAN_AREAS } from '@/Components/Technicians/data';
import CreateTechnicianModal from '@/Components/Technicians/CreateTechnicianModal';
import ReuseFilterSelect from '@/Components/ui/CustomUi/ReuseForm/ReuseFilterSelect';
import DraggableTabsWrap from '@/Components/ui/CustomUi/DraggableTabsWrap';

// TODO: wire to useGetTechniciansQuery once the endpoint exists:
/*
import { useGetTechniciansQuery } from '@/redux/features/technicians/techniciansApi';
*/

type TabFilter = 'working_today' | 'all';

export default function TechniciansPage() {
  const navigate = useNavigate();
  const [_search, setSearch] = useState('');
  const [selectedArea, setSelectedArea] = useState('All areas');
  const [activeTab, setActiveTab] = useState<TabFilter>('all');
  const [currentPage, setCurrentPage] = useState(1);
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const limit = 10;

  // TODO: wire to useGetTechniciansQuery once the endpoint exists:
  /*
  const { data, isFetching } = useGetTechniciansQuery(
    {
      page: currentPage,
      limit,
      searchTerm: _search.length > 0 ? _search : undefined,
      area: selectedArea !== 'All areas' ? selectedArea : undefined,
      isWorkingToday: activeTab === 'working_today' ? true : undefined,
    },
    { refetchOnMountOrArgChange: true }
  );
  const items = data?.data?.data ?? [];
  const total = data?.data?.total ?? 0;
  */

  const isFetching = false;
  const items = DUMMY_TECHNICIANS;
  const total = items.length;

  const workingTodayCount = items.filter((t) => t.isWorkingToday).length;
  const allCount = items.length;

  const columns: Column<ITechnicianListItem>[] = [
    {
      header: '',
      accessorKey: 'dotStatus',
      headerClassName: '!bg-white py-3.5 pl-6 w-8',
      cellClassName: 'pl-6 py-4 w-8',
      render: (val) => (
        <span
          className={`inline-block size-2 rounded-full ${val === 'amber' ? 'bg-[#F79009]' : 'bg-[#12B76A]'
            }`}
        />
      ),
    },
    {
      header: 'Name',
      accessorKey: 'name',
      headerClassName: '!text-xs !font-medium !text-[#6B6D75] !bg-white py-3.5',
      cellClassName: 'py-4',
      render: (_, row) => (
        <div className="flex items-center gap-3">
          <div className="size-7 rounded-full bg-[#E8F1FC] text-[#1668D6] font-semibold text-xs flex items-center justify-center shrink-0">
            {row.initials}
          </div>
          <span className="font-semibold text-xs text-[#1A1A1E]">{row.name}</span>
          {row.status === 'off' && (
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
      render: (val) => <span>{val}</span>,
    },
    {
      header: 'Jobs done',
      accessorKey: 'jobsDoneText',
      headerClassName: '!text-xs !font-medium !text-[#6B6D75] !bg-white py-3.5',
      cellClassName: 'py-4 text-xs',
      render: (val, row) => {
        if (row.status === 'off' || val === 'Not working') {
          return <span className="text-[#6B6D75]">{val}</span>;
        }
        return (
          <span>
            <strong className="font-semibold text-[#1A1A1E]">
              {row.jobsDoneCount ?? val?.split(' ')[0]}
            </strong>{' '}
            <span className="text-[#6B6D75]">
              of {row.jobsTotalCount ?? val?.split(' ')[2]}
            </span>
          </span>
        );
      },
    },
    {
      header: 'Speciality',
      accessorKey: 'speciality',
      headerClassName: '!text-xs !font-medium !text-[#6B6D75] !bg-white py-3.5',
      cellClassName: 'py-4 text-xs text-[#6B6D75]',
      render: (val) => <span>{val}</span>,
    },
    {
      header: 'Phone',
      accessorKey: 'phone',
      headerClassName: '!text-xs !font-medium !text-[#6B6D75] !bg-white py-3.5',
      cellClassName: 'py-4 text-xs',
      render: (val) => (
        <a
          href={`tel:${val}`}
          className="text-[#1668D6] font-medium hover:underline cursor-pointer"
          onClick={(e) => e.stopPropagation()}
        >
          {val}
        </a>
      ),
    },
    {
      header: '',
      accessorKey: 'id',
      headerClassName: '!bg-white py-3.5 pr-6 w-12 text-right',
      cellClassName: 'py-4 pr-6 w-12 text-right',
      render: (_, row) => (
        <button
          onClick={(e) => {
            e.stopPropagation();
            navigate(`/admin/technicians/${row.id}`);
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
      <EmergencyBanner />

      <PageWraper
        title="Technicians"
        description="Your team and what they're working on"
        className="space-y-6"
      >
        {/* Top bar with Button */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-[#F0F0F2] w-full pb-0.5">
          {/* Status Tabs */}
          <DraggableTabsWrap className="gap-6 flex-1 min-w-0">
            <button
              onClick={() => setActiveTab('working_today')}
              className={`pb-3 text-xs font-medium transition-all relative flex items-center gap-1.5 cursor-pointer shrink-0 whitespace-nowrap ${activeTab === 'working_today'
                ? 'text-[#1668D6] font-semibold'
                : 'text-[#6B6D75] hover:text-[#1A1A1E]'
                }`}
            >
              Working today
              <span className="text-[#8E8F96] text-[11px] font-normal">
                {workingTodayCount}
              </span>
              {activeTab === 'working_today' && (
                <span className="absolute bottom-[-1px] left-0 right-0 h-0.5 bg-[#1668D6] rounded-full" />
              )}
            </button>

            <button
              onClick={() => setActiveTab('all')}
              className={`pb-3 text-xs font-medium transition-all relative flex items-center gap-1.5 cursor-pointer shrink-0 whitespace-nowrap ${activeTab === 'all'
                ? 'text-[#1668D6] font-semibold'
                : 'text-[#6B6D75] hover:text-[#1A1A1E]'
                }`}
            >
              All
              <span className="text-[#8E8F96] text-[11px] font-normal">
                {allCount}
              </span>
              {activeTab === 'all' && (
                <span className="absolute bottom-[-1px] left-0 right-0 h-0.5 bg-[#1668D6] rounded-full" />
              )}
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

        {/* Filter Bar */}
        <div className="flex flex-wrap items-center gap-3">
          <ReuseSearchInput
            placeholder="Search technicians..."
            setSearch={setSearch}
            setPage={setCurrentPage}
            className="w-full sm:w-72"
            inputClassName="h-10 bg-[#F4F4F6] border-0 rounded-xl text-xs text-[#1A1A1E] placeholder:text-[#9A9CA3] focus-visible:ring-0 shadow-none"
          />

          <ReuseFilterSelect
            options={[
              { value: 'All areas', label: 'All areas' },
              ...TECHNICIAN_AREAS.map((area) => ({ value: area, label: area })),
            ]}
            value={selectedArea}
            onChange={setSelectedArea}
            placeholder="All areas"
            triggerClassName="h-10 bg-[#F4F4F6] border-0 rounded-xl text-xs text-[#1A1A1E] font-normal min-w-[150px] shadow-none focus-visible:ring-0"
          />
        </div>

        {/* Table Container */}
        {isFetching ? (
          <div className="py-20 flex justify-center">
            <SpinLoader />
          </div>
        ) : (
          <div className="bg-white rounded-2xl border border-[#EBEBEF] shadow-sm overflow-hidden">
            <ReusableTable
              data={items}
              columns={columns}
              onRowClick={(row) => navigate(`/admin/technicians/${row.id}`)}
              rowClassName={() => 'hover:bg-[#F9FAFB] cursor-pointer'}
              pagination={false}
              currentPage={currentPage}
              setCurrentPage={setCurrentPage}
              limit={limit}
              total={total}
            />
          </div>
        )}

        {/* Add Technician Modal */}
        <CreateTechnicianModal
          open={isCreateModalOpen}
          onClose={() => setIsCreateModalOpen(false)}
        />
      </PageWraper>
    </div>
  );
}

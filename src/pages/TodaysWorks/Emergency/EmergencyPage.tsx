import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import PageWraper from '@/Components/ui/CustomUi/PageWraper';
import ReuseTabs, { ReuseTabOption } from '@/Components/ui/CustomUi/ReuseTabs';
import ReusableTable, { Column } from '@/Components/ui/CustomUi/ReuseableTable';
import Tag from '@/Components/ui/CustomUi/ReuseTag';
import { Eye } from 'lucide-react';
import { IIncident, TIncidentTab } from '@/types';
import { useGetIncidentsQuery } from '@/redux/features/emergency/emergencyApi';
import { formatDateTime } from '@/utils/dateFormet';
import SpinLoader from '@/Components/ui/CustomUi/SpinLoader';

const nameOf = (v: { name: string } | string | null | undefined) => (v && typeof v === 'object' ? v.name : v || '—');

const TABS: { label: string; value: TIncidentTab }[] = [
  { label: 'Emergencies', value: 'emergencies' },
  { label: 'Open', value: 'open' },
  { label: 'Being handled', value: 'handling' },
  { label: 'Sorted', value: 'sorted' },
];

export default function EmergencyPage() {
  const [tab, setTab] = useState<TIncidentTab>('emergencies');
  const navigate = useNavigate();

  const { data, isFetching } = useGetIncidentsQuery({ tab }, { refetchOnMountOrArgChange: true });
  const items = data?.data ?? [];
  const counts = data?.meta?.counts ?? {};

  const tabOptions: ReuseTabOption[] = TABS.map((t) => ({
    label: t.label,
    value: t.value,
    badge: t.value === 'emergencies' ? counts.emergencies : t.value === 'open' ? counts.open : t.value === 'handling' ? counts.beingHandled : counts.sorted,
  }));

  const columns: Column<IIncident>[] = [
    {
      header: 'Severity',
      accessorKey: 'severity',
      cellClassName: 'font-medium',
      render: (val: string) => {
        if (val === 'CRITICAL') return <span className="text-red-500">Critical</span>;
        // Q-31: stored HIGH is the technician's "Caution".
        if (val === 'HIGH') return <span className="text-amber-500">Caution</span>;
        if (val === 'MEDIUM') return <span className="text-gray-500">Medium</span>;
        return <span className="text-gray-500">Low</span>;
      },
    },
    {
      header: "What's wrong",
      accessorKey: 'description',
      cellClassName: 'text-sm text-base-color max-w-[240px]',
      render: (_, row) => <span>{row.title || row.description}</span>,
    },
    {
      header: 'Pool',
      accessorKey: 'poolId',
      cellClassName: 'text-sm text-secondbase-color',
      render: (_, row) => <span>{nameOf(row.poolId)}</span>,
    },
    {
      header: 'Customer',
      accessorKey: 'customerId',
      cellClassName: 'text-sm text-base-color',
      render: (_, row) => <span>{nameOf(row.customerId)}</span>,
    },
    {
      header: 'Reported by',
      accessorKey: 'reportedBy',
      cellClassName: 'text-sm text-secondbase-color',
      render: (_, row) => <span>{nameOf(row.reportedBy)}</span>,
    },
    {
      header: 'How long ago',
      accessorKey: 'createdAt',
      render: (val: string) => <span className="text-sm tabular-nums">{formatDateTime(val)}</span>,
    },
    {
      header: 'Status',
      accessorKey: 'displayStatus',
      render: (val: string) => (
        <Tag theme={val === 'SORTED' ? 'success' : val === 'BEING_HANDLED' ? 'blue' : 'warning'}>
          {val === 'SORTED' ? 'Sorted' : val === 'BEING_HANDLED' ? 'Being handled' : 'Open'}
        </Tag>
      ),
    },
    {
      header: '',
      accessorKey: '_id',
      render: (_, row) => (
        <div className="flex items-center justify-end gap-2" onClick={(e) => e.stopPropagation()}>
          <button onClick={() => navigate(`/admin/emergency/${row._id}`)} className="p-2 rounded-lg hover:bg-gray-100 cursor-pointer text-gray-500">
            <Eye className="w-4 h-4" />
          </button>
        </div>
      ),
    },
  ];

  return (
    <PageWraper title="Emergency" description="Issues your technicians have reported" className="pt-8">
      <div className="flex flex-col gap-6">
        <ReuseTabs options={tabOptions} value={tab} onChange={(v) => setTab(v as TIncidentTab)} />

        <div className="bg-white rounded-xl border border-[#E8E8E4] overflow-hidden">
          {isFetching ? (
            <div className="flex justify-center items-center py-12"><SpinLoader /></div>
          ) : items.length === 0 ? (
            <div className="py-16 text-center text-sm text-[#6B6D75]">No incidents in this tab.</div>
          ) : (
            <ReusableTable
              data={items}
              columns={columns}
              onRowClick={(row) => navigate(`/admin/emergency/${row._id}`)}
              rowClassName={(row) => row.isEmergency ? 'bg-[#FDECEC] border-l-4 border-l-red-500' : ''}
            />
          )}
        </div>
      </div>
    </PageWraper>
  );
}

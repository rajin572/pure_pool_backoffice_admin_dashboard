import { useState } from 'react';
import { Term } from '@/lib/translatedTerm';
import { useNavigate } from 'react-router-dom';
import PageWraper from '@/Components/ui/CustomUi/PageWraper';
import ReusableTable, { Column } from '@/Components/ui/CustomUi/ReuseableTable';
import SpinLoader from '@/Components/ui/CustomUi/SpinLoader';
import { Eye, Plus } from 'lucide-react';
import { Button } from '@/Components/ui/button';
import { IVisitReport, TVisitReportStatus } from '@/types';
import CreateVisitReportModal from '@/Components/VisitReports/CreateVisitReportModal';
import DraggableTabsWrap from '@/Components/ui/CustomUi/DraggableTabsWrap';
import { useGetVisitReportsQuery } from '@/redux/features/visitReports/visitReportsApi';

const TABS: { label: string; value: TVisitReportStatus }[] = [
  { label: 'To check', value: 'TO_CHECK' },
  { label: 'Approved', value: 'APPROVED' },
  { label: 'Sent back', value: 'SENT_BACK' },
];

const hasFlag = (report: IVisitReport, match: (code: string) => boolean) => (report.flags || []).some((f) => match(f.code));

export default function VisitReportsPage() {
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState<TVisitReportStatus>('TO_CHECK');
  const [currentPage, setCurrentPage] = useState(1);
  const [createModalOpen, setCreateModalOpen] = useState(false);
  const limit = 20;

  const { data, isFetching, isError, error } = useGetVisitReportsQuery({ page: currentPage, limit, status: activeTab }, { refetchOnMountOrArgChange: true });
  const items = data?.data ?? [];
  const total = data?.meta?.total ?? 0;
  const counts = data?.meta?.counts;

  const columns: Column<IVisitReport>[] = [
    {
      header: 'DATE',
      accessorKey: 'date',
      headerClassName: '!text-xs !font-semibold !uppercase !tracking-wider !text-[#9A9CA3] !bg-white py-3.5 pl-6',
      cellClassName: 'py-4 pl-6 text-sm text-[#6B6D75]',
      // Planned day of the visit; when the work was done on another day, that day is shown under it.
      render: (val, row) => {
        const planned = val ? new Date(val as string).toLocaleDateString() : '—';
        const done = row.submittedAt ? new Date(row.submittedAt).toLocaleDateString() : null;
        return (
          <div className="flex flex-col">
            <span>{planned}</span>
            {done && done !== planned && <span className="text-xs text-[#C77A0A]">done {done}</span>}
          </div>
        );
      },
    },
    {
      header: 'TYPE',
      accessorKey: 'visitType',
      headerClassName: '!text-xs !font-semibold !uppercase !tracking-wider !text-[#9A9CA3] !bg-white py-3.5',
      cellClassName: 'py-4 text-sm text-[#16171A]',
      render: (val) => <span>{val ? String(val).charAt(0) + String(val).slice(1).toLowerCase().replace(/_/g, ' ') : '—'}</span>,
    },
    {
      header: 'TECHNICIAN',
      accessorKey: 'technicianName',
      headerClassName: '!text-xs !font-semibold !uppercase !tracking-wider !text-[#9A9CA3] !bg-white py-3.5',
      cellClassName: 'py-4 text-sm text-[#16171A]',
      render: (val) => <span>{String(val || '—')}</span>,
    },
    {
      header: 'CUSTOMER',
      accessorKey: 'customerName',
      headerClassName: '!text-xs !font-semibold !uppercase !tracking-wider !text-[#9A9CA3] !bg-white py-3.5',
      cellClassName: 'py-4 text-sm font-semibold text-[#16171A]',
      render: (val) => <span>{String(val || '—')}</span>,
    },
    {
      header: 'POOL',
      accessorKey: 'poolName',
      headerClassName: '!text-xs !font-semibold !uppercase !tracking-wider !text-[#9A9CA3] !bg-white py-3.5',
      cellClassName: 'py-4 text-sm text-[#6B6D75]',
      render: (val) => <span>{String(val || '—')}</span>,
    },
    {
      header: 'DURATION',
      accessorKey: 'durationMinutes',
      headerClassName: '!text-xs !font-semibold !uppercase !tracking-wider !text-[#9A9CA3] !bg-white py-3.5',
      cellClassName: 'py-4 text-sm text-[#6B6D75]',
      render: (val) => {
        const m = val as number | undefined;
        if (m == null) return <span>—</span>;
        return <span>{m >= 60 ? `${Math.floor(m / 60)}h ${m % 60}m` : `${m}m`}</span>;
      },
    },
    {
      header: 'PH',
      accessorKey: 'ph',
      headerClassName: '!text-xs !font-semibold !uppercase !tracking-wider !text-[#9A9CA3] !bg-white py-3.5',
      cellClassName: 'py-4 text-sm',
      render: (val, row) => {
        const warn = hasFlag(row, (c) => c.startsWith('PH_'));
        return <span className={warn ? 'font-semibold text-[#C77A0A]' : 'text-[#16171A]'}>{val != null ? String(val) : '—'}</span>;
      },
    },
    {
      header: 'CHLORINE',
      accessorKey: 'chlorine',
      headerClassName: '!text-xs !font-semibold !uppercase !tracking-wider !text-[#9A9CA3] !bg-white py-3.5',
      cellClassName: 'py-4 text-sm',
      render: (val, row) => {
        const warn = hasFlag(row, (c) => c.startsWith('CHLORINE_'));
        return <span className={warn ? 'font-semibold text-[#C77A0A]' : 'text-[#16171A]'}>{val != null ? String(val) : '—'}</span>;
      },
    },
    {
      header: 'PHOTOS',
      accessorKey: 'photoCount',
      headerClassName: '!text-xs !font-semibold !uppercase !tracking-wider !text-[#9A9CA3] !bg-white py-3.5',
      cellClassName: 'py-4 text-sm',
      render: (val, row) => {
        const warn = hasFlag(row, (c) => c === 'FEW_PHOTOS');
        return <span className={warn ? 'font-semibold text-[#C77A0A]' : 'text-[#16171A]'}>{val != null ? String(val) : 0}</span>;
      },
    },
    {
      header: 'FLAGS',
      accessorKey: 'flags',
      headerClassName: '!text-xs !font-semibold !uppercase !tracking-wider !text-[#9A9CA3] !bg-white py-3.5',
      cellClassName: 'py-4 text-sm max-w-[220px]',
      render: (_, row) =>
        row.flags?.length ? <span className="text-sm font-medium text-[#C77A0A] line-clamp-2">{row.flags.map((f) => f.message).join('; ')}</span> : null,
    },
    {
      header: '',
      accessorKey: '_id',
      headerClassName: '!bg-white py-3.5 pr-6',
      cellClassName: 'py-4 pr-6 text-right',
      render: (_, row) => (
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            navigate(`/admin/visit-reports/${row._id}`);
          }}
          className="text-[#9A9CA3] hover:text-[#1668D6] p-1.5 rounded-lg hover:bg-gray-100 transition-colors cursor-pointer"
          title="View Visit Report"
        >
          <Eye className="size-4" />
        </button>
      ),
    },
  ];

  return (
    <>

      <PageWraper
        title={<Term>Visit reports</Term>}
        description="Completed visits waiting to be checked"
        actions={
          <Button type="button" onClick={() => setCreateModalOpen(true)} className="flex items-center gap-1.5 px-4 py-2 text-sm font-medium bg-[#1668D6] hover:bg-[#1255B0] text-white rounded-xl shadow-xs">
            <Plus className="size-4" />
            <span>Create report</span>
          </Button>
        }
      >
        <div className="space-y-5">
          <DraggableTabsWrap className="gap-8 border-b border-[#E8E8E4]">
            {TABS.map((t) => {
              const isActive = activeTab === t.value;
              return (
                <button
                  key={t.value}
                  type="button"
                  onClick={() => {
                    setActiveTab(t.value);
                    setCurrentPage(1);
                  }}
                  className={`relative pb-3 text-sm font-medium transition-colors flex items-center gap-2 cursor-pointer shrink-0 whitespace-nowrap ${isActive ? 'text-[#1668D6] font-semibold' : 'text-[#6B6D75] hover:text-[#16171A]'}`}
                >
                  <span>{t.label}</span>
                  <span className={`text-xs px-2 py-0.5 rounded-full transition-colors ${isActive ? 'bg-[#EEF4FD] text-[#1668D6] font-semibold' : 'bg-[#F4F4F2] text-[#9A9CA3] font-normal'}`}>
                    {counts?.[t.value] ?? 0}
                  </span>
                  {isActive && <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-[#1668D6] rounded-full" />}
                </button>
              );
            })}
          </DraggableTabsWrap>

          {isFetching ? (
            <div className="flex justify-center items-center py-20">
              <SpinLoader />
            </div>
          ) : isError ? (
            <div className="py-20 text-center text-sm text-[#D6493C]">
              {(error as { data?: { error?: { message?: string } } })?.data?.error?.message || 'Could not load visit reports.'}
            </div>
          ) : items.length === 0 ? (
            <div className="py-20 text-center text-sm text-[#6B6D75]">Nothing here.</div>
          ) : (
            <div className="bg-white rounded-2xl border border-[#E8E8E4] overflow-hidden shadow-xs">
              <ReusableTable
                data={items}
                columns={columns}
                scroll={false}
                headerClassName="!bg-white border-b border-[#E8E8E4]"
                onRowClick={(row) => navigate(`/admin/visit-reports/${row._id}`)}
                rowClassName={(row) => (row.flags?.length ? 'border-l-[3px] border-l-[#C77A0A] hover:bg-gray-50/70 transition-colors cursor-pointer' : 'border-l-[3px] border-l-transparent hover:bg-gray-50/70 transition-colors cursor-pointer')}
                pagination
                currentPage={currentPage}
                setCurrentPage={setCurrentPage}
                limit={limit}
                total={total}
              />
            </div>
          )}
        </div>
      </PageWraper>

      <CreateVisitReportModal open={createModalOpen} onClose={() => setCreateModalOpen(false)} />
    </>
  );
}

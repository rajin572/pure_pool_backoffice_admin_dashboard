import { useState, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import PageWraper from '@/Components/ui/CustomUi/PageWraper';
import ReuseSearchInput from '@/Components/ui/CustomUi/ReuseForm/ReuseSearchInput';
import ReusableTable, { Column } from '@/Components/ui/CustomUi/ReuseableTable';
import EmergencyBanner from '@/Components/ui/CustomUi/EmergencyBanner';
import SpinLoader from '@/Components/ui/CustomUi/SpinLoader';
import ConfirmModal from '@/Components/ui/CustomUi/Modal/ConfirmModal';
import { Eye, Plus } from 'lucide-react';
import { Button } from '@/Components/ui/button';
import { IVisitReportItem, VisitReportStatus } from '@/types';
import { DUMMY_VISIT_REPORTS } from '@/Components/VisitReports/data';
import CreateVisitReportModal from '@/Components/VisitReports/CreateVisitReportModal';
import EditVisitReportModal from '@/Components/VisitReports/EditVisitReportModal';
import DraggableTabsWrap from '@/Components/ui/CustomUi/DraggableTabsWrap';

// TODO: wire to useGetVisitReportsQuery and useDeleteVisitReportMutation once the endpoint exists.
/*
import {
  useGetVisitReportsQuery,
  useDeleteVisitReportMutation,
} from '@/redux/features/visitReports/visitReportsApi';
import tryCatchWrapper from '@/utils/tryCatchWrapper';
*/

export default function VisitReportsPage() {
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState<VisitReportStatus>('To check');
  const [_search, setSearch] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const limit = 10;

  // Modal states
  const [createModalOpen, setCreateModalOpen] = useState(false);
  const [editModalOpen, setEditModalOpen] = useState(false);
  const [deleteModalOpen, setDeleteModalOpen] = useState(false);
  const [selectedReport, setSelectedReport] = useState<IVisitReportItem | null>(null);

  // TODO: wire to useGetVisitReportsQuery once the endpoint exists.
  /*
  const { data, isFetching } = useGetVisitReportsQuery({
    page: currentPage,
    limit,
    status: activeTab,
    searchTerm: _search.length > 0 ? _search : undefined,
    searchParams: _search.length > 0 ? _search : undefined,
  }, { refetchOnMountOrArgChange: true });
  const [deleteVisitReport, { isLoading: isDeleting }] = useDeleteVisitReportMutation();
  const reportsList = data?.data?.data ?? [];
  const total = data?.data?.meta?.total ?? 0;
  */

  const isFetching = false;

  // Design-only static dataset fallback
  const allReports = DUMMY_VISIT_REPORTS;
  const items = useMemo(() => {
    return allReports.filter((item) => item.status === activeTab);
  }, [allReports, activeTab]);

  const total = items.length;

  // Tab counts
  const toCheckCount = allReports.filter((r) => r.status === 'To check').length;
  const approvedCount = allReports.filter((r) => r.status === 'Approved').length;
  const sentBackCount = allReports.filter((r) => r.status === 'Sent back').length;

  const tabs: { label: VisitReportStatus; count: number }[] = [
    { label: 'To check', count: toCheckCount },
    { label: 'Approved', count: approvedCount },
    { label: 'Sent back', count: sentBackCount },
  ];

  const handleDeleteConfirm = async (_record: IVisitReportItem) => {
    // TODO: wire to useDeleteVisitReportMutation once the endpoint exists.
    /*
    const res = await tryCatchWrapper(
      deleteVisitReport,
      _record.id,
      { toastLoadingMessage: 'Deleting visit report...' }
    );
    if (res?.success) {
      setDeleteModalOpen(false);
      setSelectedReport(null);
    }
    */
    setDeleteModalOpen(false);
    setSelectedReport(null);
  };

  const columns: Column<IVisitReportItem>[] = [
    {
      header: 'DATE',
      accessorKey: 'date',
      headerClassName: '!text-xs !font-semibold !uppercase !tracking-wider !text-[#9A9CA3] !bg-white py-3.5 pl-6',
      cellClassName: 'py-4 pl-6 text-sm text-[#6B6D75]',
      render: (val) => <span>{val}</span>,
    },
    {
      header: 'TECHNICIAN',
      accessorKey: 'technician',
      headerClassName: '!text-xs !font-semibold !uppercase !tracking-wider !text-[#9A9CA3] !bg-white py-3.5',
      cellClassName: 'py-4 text-sm text-[#16171A]',
      render: (val) => <span>{val}</span>,
    },
    {
      header: 'CUSTOMER',
      accessorKey: 'customer',
      headerClassName: '!text-xs !font-semibold !uppercase !tracking-wider !text-[#9A9CA3] !bg-white py-3.5',
      cellClassName: 'py-4 text-sm font-semibold text-[#16171A]',
      render: (val) => <span>{val}</span>,
    },
    {
      header: 'POOL',
      accessorKey: 'pool',
      headerClassName: '!text-xs !font-semibold !uppercase !tracking-wider !text-[#9A9CA3] !bg-white py-3.5',
      cellClassName: 'py-4 text-sm text-[#6B6D75]',
      render: (val) => <span>{val}</span>,
    },
    {
      header: 'DURATION',
      accessorKey: 'duration',
      headerClassName: '!text-xs !font-semibold !uppercase !tracking-wider !text-[#9A9CA3] !bg-white py-3.5',
      cellClassName: 'py-4 text-sm text-[#6B6D75]',
      render: (val) => <span>{val}</span>,
    },
    {
      header: 'PH',
      accessorKey: 'pH',
      headerClassName: '!text-xs !font-semibold !uppercase !tracking-wider !text-[#9A9CA3] !bg-white py-3.5',
      cellClassName: 'py-4 text-sm',
      render: (val, row) => {
        const isAbnormal = row.status === 'Sent back' || (row.flag && row.flag.toLowerCase().includes('ph'));
        return (
          <span className={isAbnormal ? 'font-semibold text-[#C77A0A]' : 'text-[#16171A]'}>
            {val}
          </span>
        );
      },
    },
    {
      header: 'CHLORINE',
      accessorKey: 'chlorine',
      headerClassName: '!text-xs !font-semibold !uppercase !tracking-wider !text-[#9A9CA3] !bg-white py-3.5',
      cellClassName: 'py-4 text-sm',
      render: (val, row) => {
        const isLow =
          row.flag?.toLowerCase().includes('chlorine') ||
          row.id === '1' ||
          row.id === '10';
        return (
          <span className={isLow ? 'font-semibold text-[#C77A0A]' : 'text-[#16171A]'}>
            {val}
          </span>
        );
      },
    },
    {
      header: 'PHOTOS',
      accessorKey: 'photosCount',
      headerClassName: '!text-xs !font-semibold !uppercase !tracking-wider !text-[#9A9CA3] !bg-white py-3.5',
      cellClassName: 'py-4 text-sm',
      render: (val, row) => {
        const isWarning =
          row.flag?.toLowerCase().includes('photo') ||
          (row.id === '1' || row.id === '3' || row.id === '10');
        return (
          <span className={isWarning ? 'font-semibold text-[#C77A0A]' : 'text-[#16171A]'}>
            {val}
          </span>
        );
      },
    },
    {
      header: 'FLAG',
      accessorKey: 'flag',
      headerClassName: '!text-xs !font-semibold !uppercase !tracking-wider !text-[#9A9CA3] !bg-white py-3.5',
      cellClassName: 'py-4 text-sm',
      render: (val) => {
        if (!val) return null;
        return <span className="text-sm font-medium text-[#C77A0A]">{val}</span>;
      },
    },
    {
      header: '',
      accessorKey: 'id',
      headerClassName: '!bg-white py-3.5 pr-6',
      cellClassName: 'py-4 pr-6 text-right',
      render: (_, row) => (
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            navigate(`/admin/visit-reports/${row.id}`);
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
      {/* Top Emergency Banner matching design */}
      <EmergencyBanner viewHref="/admin/emergency/1" />

      <PageWraper
        title="Visit reports"
        description="Completed visits waiting to be checked"
        actions={
          <Button
            type="button"
            onClick={() => setCreateModalOpen(true)}
            className="flex items-center gap-1.5 px-4 py-2 text-sm font-medium bg-[#1668D6] hover:bg-[#1255B0] text-white rounded-xl shadow-xs"
          >
            <Plus className="size-4" />
            <span>Create report</span>
          </Button>
        }
      >
        <div className="space-y-5">
          {/* Status Tabs matching Pure Pool Backoffice.png */}
          <DraggableTabsWrap className="gap-8 border-b border-[#E8E8E4]">
            {tabs.map((t) => {
              const isActive = activeTab === t.label;
              return (
                <button
                  key={t.label}
                  type="button"
                  onClick={() => {
                    setActiveTab(t.label);
                    setCurrentPage(1);
                  }}
                  className={`relative pb-3 text-sm font-medium transition-colors flex items-center gap-2 cursor-pointer shrink-0 whitespace-nowrap ${isActive ? 'text-[#1668D6] font-semibold' : 'text-[#6B6D75] hover:text-[#16171A]'
                    }`}
                >
                  <span>{t.label}</span>
                  <span
                    className={`text-xs px-2 py-0.5 rounded-full transition-colors ${isActive
                      ? 'bg-[#EEF4FD] text-[#1668D6] font-semibold'
                      : 'bg-[#F4F4F2] text-[#9A9CA3] font-normal'
                      }`}
                  >
                    {t.count}
                  </span>
                  {isActive && (
                    <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-[#1668D6] rounded-full" />
                  )}
                </button>
              );
            })}
          </DraggableTabsWrap>

          {/* Search Bar */}
          <div className="max-w-md">
            <ReuseSearchInput
              placeholder="Search reports..."
              setSearch={setSearch}
              setPage={setCurrentPage}
            />
          </div>

          {/* Visit Reports Table */}
          {isFetching ? (
            <div className="flex justify-center items-center py-20">
              <SpinLoader />
            </div>
          ) : (
            <div className="bg-white rounded-2xl border border-[#E8E8E4] overflow-hidden shadow-xs">
              <ReusableTable
                data={items}
                columns={columns}
                scroll={false}
                headerClassName="!bg-white border-b border-[#E8E8E4]"
                onRowClick={(row) => navigate(`/admin/visit-reports/${row.id}`)}
                rowClassName={(row) =>
                  row.flag
                    ? 'border-l-[3px] border-l-[#C77A0A] hover:bg-gray-50/70 transition-colors'
                    : 'border-l-[3px] border-l-transparent hover:bg-gray-50/70 transition-colors'
                }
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

      {/* Create Visit Report Modal (POST friendly) */}
      <CreateVisitReportModal
        open={createModalOpen}
        onClose={() => setCreateModalOpen(false)}
      />

      {/* Edit Visit Report Modal (PATCH friendly) */}
      {selectedReport && (
        <EditVisitReportModal
          open={editModalOpen}
          onClose={() => {
            setEditModalOpen(false);
            setSelectedReport(null);
          }}
          report={selectedReport}
        />
      )}

      {/* Confirm Delete Modal (DELETE friendly) */}
      <ConfirmModal<IVisitReportItem>
        open={deleteModalOpen}
        onCancel={() => {
          setDeleteModalOpen(false);
          setSelectedReport(null);
        }}
        currentRecord={selectedReport}
        onConfirm={handleDeleteConfirm}
        title="Delete Visit Report"
        description={`Are you sure you want to delete the visit report for ${selectedReport?.customer}? This action cannot be undone.`}
        confirmText="Delete Report"
        cancelText="Cancel"
        variant="danger"
        iconPreset="delete"
      />
    </>
  );
}

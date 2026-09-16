import { useState, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import PageWraper from '@/Components/ui/CustomUi/PageWraper';
import ReuseSearchInput from '@/Components/ui/CustomUi/ReuseForm/ReuseSearchInput';
import ReusableTable, { Column } from '@/Components/ui/CustomUi/ReuseableTable';
import EmergencyBanner from '@/Components/ui/CustomUi/EmergencyBanner';
import SpinLoader from '@/Components/ui/CustomUi/SpinLoader';
import Tag from '@/Components/ui/CustomUi/ReuseTag';
import { Button } from '@/Components/ui/button';
import { Eye, Plus } from 'lucide-react';
import { IContractItem } from '@/types';
import { DUMMY_CONTRACTS } from '@/Components/Contracts/data';
import CreateContractModal from '@/Components/Contracts/CreateContractModal';
import EditContractModal from '@/Components/Contracts/EditContractModal';
import ConfirmModal from '@/Components/ui/CustomUi/Modal/ConfirmModal';
import DraggableTabsWrap from '@/Components/ui/CustomUi/DraggableTabsWrap';

// TODO: wire to useGetContractsQuery once the endpoint exists.
/*
import {
  useGetContractsQuery,
  useDeleteContractMutation,
} from '@/redux/features/contracts/contractsApi';
import tryCatchWrapper from '@/utils/tryCatchWrapper';
*/

type TabFilter = 'Active' | 'Ending soon' | 'Expired';

export default function ContractsPage() {
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState<TabFilter>('Active');
  const [_search, setSearch] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const limit = 10;

  // Modals state
  const [createModalOpen, setCreateModalOpen] = useState(false);
  const [editModalOpen, setEditModalOpen] = useState(false);
  const [selectedContract, setSelectedContract] = useState<IContractItem | null>(null);
  const [deleteConfirmOpen, setDeleteConfirmOpen] = useState(false);
  const [contractToDelete, setContractToDelete] = useState<IContractItem | null>(null);

  // TODO: wire to useGetContractsQuery once the endpoint exists.
  /*
  const { data, isFetching } = useGetContractsQuery({
    page: currentPage,
    limit,
    status: activeTab,
    searchTerm: _search.length > 0 ? _search : undefined,
    searchParams: _search.length > 0 ? _search : undefined,
  }, { refetchOnMountOrArgChange: true });
  const [deleteContract] = useDeleteContractMutation();
  const contractList = data?.data?.data ?? [];
  const total = data?.data?.meta?.total ?? 0;
  */

  const isFetching = false;
  const allContracts = DUMMY_CONTRACTS;

  // In design-only mode, filter items according to active tab
  const items = useMemo(() => {
    return allContracts.filter((item) => item.status === activeTab);
  }, [allContracts, activeTab]);

  const total = items.length;

  // Tab counts
  const activeCount = allContracts.filter((c) => c.status === 'Active').length;
  const endingSoonCount = allContracts.filter((c) => c.status === 'Ending soon').length;
  const expiredCount = allContracts.filter((c) => c.status === 'Expired').length;

  const tabs: { label: TabFilter; count: number }[] = [
    { label: 'Active', count: activeCount },
    { label: 'Ending soon', count: endingSoonCount },
    { label: 'Expired', count: expiredCount },
  ];

  const handleDeleteConfirm = async () => {
    if (!contractToDelete) return;

    // TODO: wire to useDeleteContractMutation once the endpoint exists.
    /*
    const res = await tryCatchWrapper(
      deleteContract,
      { params: { id: contractToDelete.id } },
      { toastLoadingMessage: 'Terminating contract...', toastSuccessMessage: 'Contract terminated successfully' }
    );
    if (res?.success) {
      setDeleteConfirmOpen(false);
      setContractToDelete(null);
      return;
    }
    */

    setDeleteConfirmOpen(false);
    setContractToDelete(null);
  };

  const columns: Column<IContractItem>[] = [
    {
      header: 'CUSTOMER',
      accessorKey: 'customer',
      headerClassName: '!text-xs !font-medium !text-[#6B6D75] !bg-white py-3.5 pl-6',
      cellClassName: 'pl-6 py-4 text-xs font-semibold text-[#1A1A1E]',
      render: (val) => <span>{val}</span>,
    },
    {
      header: 'PLAN',
      accessorKey: 'plan',
      headerClassName: '!text-xs !font-medium !text-[#6B6D75] !bg-white py-3.5',
      cellClassName: 'py-4 text-xs text-[#1A1A1E]',
      render: (val) => <span>{val}</span>,
    },
    {
      header: 'VALUE',
      accessorKey: 'value',
      headerClassName: '!text-xs !font-medium !text-[#6B6D75] !bg-white py-3.5',
      cellClassName: 'py-4 text-xs text-[#1A1A1E]',
      render: (val) => <span>{val}</span>,
    },
    {
      header: 'START',
      accessorKey: 'start',
      headerClassName: '!text-xs !font-medium !text-[#6B6D75] !bg-white py-3.5',
      cellClassName: 'py-4 text-xs text-[#6B6D75]',
      render: (val) => <span>{val}</span>,
    },
    {
      header: 'END',
      accessorKey: 'end',
      headerClassName: '!text-xs !font-medium !text-[#6B6D75] !bg-white py-3.5',
      cellClassName: 'py-4 text-xs text-[#6B6D75]',
      render: (val) => <span>{val}</span>,
    },
    {
      header: 'DAYS LEFT',
      accessorKey: 'daysLeft',
      headerClassName: '!text-xs !font-medium !text-[#6B6D75] !bg-white py-3.5',
      cellClassName: 'py-4 text-xs text-[#6B6D75]',
      render: (val) => <span>{val}</span>,
    },
    {
      header: 'STATUS',
      accessorKey: 'status',
      headerClassName: '!text-xs !font-medium !text-[#6B6D75] !bg-white py-3.5',
      cellClassName: 'py-4 text-xs',
      render: (val) => {
        if (val === 'Ending soon') {
          return (
            <Tag className="bg-[#FEF6EE] text-[#B54708] font-medium text-xs rounded-full px-2.5 py-0.5 border-0">
              Ending soon
            </Tag>
          );
        }
        if (val === 'Expired') {
          return (
            <Tag className="bg-[#FDECEC] text-[#D6493C] font-medium text-xs rounded-full px-2.5 py-0.5 border-0">
              Expired
            </Tag>
          );
        }
        return (
          <Tag className="bg-[#EDFDF5] text-[#027A48] font-medium text-xs rounded-full px-2.5 py-0.5 border-0">
            Active
          </Tag>
        );
      },
    },
    {
      header: '',
      accessorKey: 'id',
      headerClassName: '!bg-white py-3.5 pr-6',
      cellClassName: 'py-4 pr-6 text-right',
      render: (_, row) => (
        <div className="flex items-center justify-end">
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              navigate(`/admin/contracts/${row.id}`);
            }}
            className="text-[#9A9CA3] hover:text-[#1668D6] p-1.5 rounded-md hover:bg-gray-100 transition-colors cursor-pointer"
            title="View Contract Details"
          >
            <Eye className="size-4" />
          </button>
        </div>
      ),
    },
  ];

  return (
    <>
      {/* Top Emergency Banner matching design */}
      <EmergencyBanner viewHref="/admin/emergency/1" />

      <PageWraper
        title="Contracts"
        description="Signed agreements and renewals"
        actions={
          <Button
            type="button"
            onClick={() => setCreateModalOpen(true)}
            className="px-5 py-2.5 text-sm font-medium bg-[#1668D6] hover:bg-[#1255B0] text-white rounded-xl shadow-xs cursor-pointer flex items-center gap-2"
          >
            <Plus className="size-4" />
            New contract
          </Button>
        }
      >
        <div className="space-y-6">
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
              placeholder="Search contracts..."
              setSearch={setSearch}
              setPage={setCurrentPage}
            />
          </div>

          {/* Contracts Table */}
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
                onRowClick={(row) => navigate(`/admin/contracts/${row.id}`)}
                rowClassName={() => 'cursor-pointer hover:bg-gray-50/70 transition-colors'}
                pagination={total > limit}
                currentPage={currentPage}
                setCurrentPage={setCurrentPage}
                limit={limit}
                total={total}
              />
            </div>
          )}
        </div>
      </PageWraper>

      {/* Create Contract Modal */}
      <CreateContractModal
        open={createModalOpen}
        onClose={() => setCreateModalOpen(false)}
        onCreated={() => {
          // Handled
        }}
      />

      {/* Edit Contract Modal */}
      <EditContractModal
        open={editModalOpen}
        onClose={() => {
          setEditModalOpen(false);
          setSelectedContract(null);
        }}
        contract={selectedContract}
        onUpdated={() => {
          // Handled
        }}
      />

      {/* Delete / Terminate Confirm Modal */}
      <ConfirmModal<IContractItem>
        open={deleteConfirmOpen}
        onCancel={() => {
          setDeleteConfirmOpen(false);
          setContractToDelete(null);
        }}
        currentRecord={contractToDelete}
        onConfirm={handleDeleteConfirm}
        title="Terminate Contract"
        description={`Are you sure you want to terminate the contract for ${contractToDelete?.customer}? This agreement will be marked as inactive.`}
        confirmText="Terminate"
        cancelText="Cancel"
        variant="danger"
        iconPreset="cancel"
      />
    </>
  );
}

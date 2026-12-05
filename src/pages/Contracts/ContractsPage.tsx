import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import PageWraper from '@/Components/ui/CustomUi/PageWraper';
import ReusableTable, { Column } from '@/Components/ui/CustomUi/ReuseableTable';
import SpinLoader from '@/Components/ui/CustomUi/SpinLoader';
import Tag from '@/Components/ui/CustomUi/ReuseTag';
import { Button } from '@/Components/ui/button';
import { Eye, Plus } from 'lucide-react';
import { IContract } from '@/types';
import CreateContractModal from '@/Components/Contracts/CreateContractModal';
import DraggableTabsWrap from '@/Components/ui/CustomUi/DraggableTabsWrap';
import { useGetContractsQuery } from '@/redux/features/contracts/contractsApi';

type TermTab = 'active' | 'ending-soon' | 'expired';
type TabFilter = 'awaiting-signature' | 'awaiting-payment' | TermTab;
const TAB_LABEL: Record<TabFilter, string> = {
  'awaiting-signature': 'Awaiting signature',
  'awaiting-payment': 'Awaiting payment',
  active: 'Active',
  'ending-soon': 'Ending soon',
  expired: 'Expired',
};

const nameOf = (v: { name: string } | string | null | undefined) => (v && typeof v === 'object' ? v.name : '—');

export default function ContractsPage() {
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState<TabFilter>('active');
  const [createModalOpen, setCreateModalOpen] = useState(false);

  // The backend `tab` filter covers only ACTIVE/EXPIRED contracts, so the two pre-activation
  // stages are listed by status: AWAITING_SIGNATURE, and SIGNED (signed, invoice not paid yet).
  const awaitingSignature = useGetContractsQuery({ status: 'AWAITING_SIGNATURE' }, { refetchOnMountOrArgChange: true });
  const awaitingPayment = useGetContractsQuery({ status: 'SIGNED' }, { refetchOnMountOrArgChange: true });
  const isStageTab = activeTab === 'awaiting-signature' || activeTab === 'awaiting-payment';
  const term = useGetContractsQuery({ tab: (isStageTab ? 'active' : activeTab) as TermTab }, { refetchOnMountOrArgChange: true });

  const current =
    activeTab === 'awaiting-signature' ? awaitingSignature : activeTab === 'awaiting-payment' ? awaitingPayment : term;
  const { isFetching, isError, error } = current;
  const items = current.data?.data ?? [];
  const counts = term.data?.meta?.counts ?? { active: 0, endingSoon: 0, expired: 0 };

  const tabs: { key: TabFilter; count: number }[] = [
    { key: 'awaiting-signature', count: awaitingSignature.data?.data?.length ?? 0 },
    { key: 'awaiting-payment', count: awaitingPayment.data?.data?.length ?? 0 },
    { key: 'active', count: counts.active },
    { key: 'ending-soon', count: counts.endingSoon },
    { key: 'expired', count: counts.expired },
  ];

  const columns: Column<IContract>[] = [
    {
      header: 'CUSTOMER',
      accessorKey: 'customerId',
      headerClassName: '!text-xs !font-medium !text-[#6B6D75] !bg-white py-3.5 pl-6',
      cellClassName: 'pl-6 py-4 text-xs font-semibold text-[#1A1A1E]',
      render: (val) => <span>{nameOf(val as never)}</span>,
    },
    {
      header: 'PLAN',
      accessorKey: 'planId',
      headerClassName: '!text-xs !font-medium !text-[#6B6D75] !bg-white py-3.5',
      cellClassName: 'py-4 text-xs text-[#1A1A1E]',
      render: (val) => <span>{nameOf(val as never)}</span>,
    },
    {
      header: 'VALUE',
      accessorKey: 'lockedPrice',
      headerClassName: '!text-xs !font-medium !text-[#6B6D75] !bg-white py-3.5',
      cellClassName: 'py-4 text-xs text-[#1A1A1E]',
      render: (val) => <span>€{Number(val).toLocaleString()}/year</span>,
    },
    {
      header: 'START',
      accessorKey: 'startsAt',
      headerClassName: '!text-xs !font-medium !text-[#6B6D75] !bg-white py-3.5',
      cellClassName: 'py-4 text-xs text-[#6B6D75]',
      render: (val) => <span>{val ? new Date(val as string).toLocaleDateString() : '—'}</span>,
    },
    {
      header: 'END',
      accessorKey: 'endsAt',
      headerClassName: '!text-xs !font-medium !text-[#6B6D75] !bg-white py-3.5',
      cellClassName: 'py-4 text-xs text-[#6B6D75]',
      render: (val) => <span>{val ? new Date(val as string).toLocaleDateString() : '—'}</span>,
    },
    {
      header: 'DAYS LEFT',
      accessorKey: 'daysLeft',
      headerClassName: '!text-xs !font-medium !text-[#6B6D75] !bg-white py-3.5',
      cellClassName: 'py-4 text-xs text-[#6B6D75]',
      render: (val) => <span>{val != null ? `${val} days` : '—'}</span>,
    },
    {
      header: 'STATUS',
      accessorKey: 'displayStatus',
      headerClassName: '!text-xs !font-medium !text-[#6B6D75] !bg-white py-3.5',
      cellClassName: 'py-4 text-xs',
      render: (val) => {
        if (val === 'ENDING_SOON') {
          return <Tag className="bg-[#FEF6EE] text-[#B54708] font-medium text-xs rounded-full px-2.5 py-0.5 border-0">Ending soon</Tag>;
        }
        if (val === 'EXPIRED' || val === 'CANCELLED') {
          return <Tag className="bg-[#FDECEC] text-[#D6493C] font-medium text-xs rounded-full px-2.5 py-0.5 border-0">{String(val)}</Tag>;
        }
        if (val === 'ACTIVE') {
          return <Tag className="bg-[#EDFDF5] text-[#027A48] font-medium text-xs rounded-full px-2.5 py-0.5 border-0">Active</Tag>;
        }
        if (val === 'AWAITING_SIGNATURE' || val === 'SIGNED') {
          return (
            <Tag className="bg-[#FEF6EE] text-[#B54708] font-medium text-xs rounded-full px-2.5 py-0.5 border-0">
              {val === 'SIGNED' ? 'Awaiting payment' : 'Awaiting signature'}
            </Tag>
          );
        }
        return <Tag className="bg-[#F2F4F7] text-[#344054] font-medium text-xs rounded-full px-2.5 py-0.5 border-0">{String(val)}</Tag>;
      },
    },
    {
      header: '',
      accessorKey: '_id',
      headerClassName: '!bg-white py-3.5 pr-6',
      cellClassName: 'py-4 pr-6 text-right',
      render: (_, row) => (
        <div className="flex items-center justify-end">
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              navigate(`/admin/contracts/${row._id}`);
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
          <DraggableTabsWrap className="gap-8 border-b border-[#E8E8E4]">
            {tabs.map((t) => {
              const isActive = activeTab === t.key;
              return (
                <button
                  key={t.key}
                  type="button"
                  onClick={() => setActiveTab(t.key)}
                  className={`relative pb-3 text-sm font-medium transition-colors flex items-center gap-2 cursor-pointer shrink-0 whitespace-nowrap ${
                    isActive ? 'text-[#1668D6] font-semibold' : 'text-[#6B6D75] hover:text-[#16171A]'
                  }`}
                >
                  <span>{TAB_LABEL[t.key]}</span>
                  <span
                    className={`text-xs px-2 py-0.5 rounded-full transition-colors ${
                      isActive ? 'bg-[#EEF4FD] text-[#1668D6] font-semibold' : 'bg-[#F4F4F2] text-[#9A9CA3] font-normal'
                    }`}
                  >
                    {t.count}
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
              {(error as { data?: { error?: { message?: string } } })?.data?.error?.message || 'Could not load contracts.'}
            </div>
          ) : items.length === 0 ? (
            <div className="py-20 text-center text-sm text-[#6B6D75]">No contracts in this state.</div>
          ) : (
            <div className="bg-white rounded-2xl border border-[#E8E8E4] overflow-hidden shadow-xs">
              <ReusableTable
                data={items}
                columns={columns}
                scroll={false}
                headerClassName="!bg-white border-b border-[#E8E8E4]"
                onRowClick={(row) => navigate(`/admin/contracts/${row._id}`)}
                rowClassName={() => 'cursor-pointer hover:bg-gray-50/70 transition-colors'}
                pagination={false}
              />
            </div>
          )}
        </div>
      </PageWraper>

      <CreateContractModal open={createModalOpen} onClose={() => setCreateModalOpen(false)} />
    </>
  );
}

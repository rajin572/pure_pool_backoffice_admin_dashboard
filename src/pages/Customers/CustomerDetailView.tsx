import { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import SpinLoader from '@/Components/ui/CustomUi/SpinLoader';
import { Button } from '@/Components/ui/button';
import { MessageSquare, ArrowLeft, Lock, Unlock } from 'lucide-react';
import CustomerOverviewTab from '@/Components/Customers/CustomerOverviewTab';
import CustomerPoolsTab from '@/Components/Customers/CustomerPoolsTab';
import CustomerVisitsTab from '@/Components/Customers/CustomerVisitsTab';
import CustomerMoneyTab from '@/Components/Customers/CustomerMoneyTab';
import CustomerContractsTab from '@/Components/Customers/CustomerContractsTab';
import { cn } from '@/lib/utils';
import Container from '@/Components/ui/CustomUi/Container';
import DraggableTabsWrap from '@/Components/ui/CustomUi/DraggableTabsWrap';
import {
  useGetCustomerByIdQuery,
  useSetCustomerStatusMutation,
} from '@/redux/features/customers/customersApi';
import { useCreateConversationMutation } from '@/redux/features/messages/messagesApi';
import tryCatchWrapper from '@/utils/tryCatchWrapper';

type TabType = 'Overview' | 'Pools' | 'Visits' | 'Money' | 'Contracts';

const initialsOf = (name: string) =>
  name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase())
    .join('') || '?';

export default function CustomerDetailView() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState<TabType>('Overview');

  const { data, isFetching, isError, error } = useGetCustomerByIdQuery(id as string, {
    skip: !id,
    refetchOnMountOrArgChange: true,
  });
  const [setCustomerStatus, { isLoading: isUpdatingStatus }] = useSetCustomerStatusMutation();
  const [createConversation] = useCreateConversationMutation();
  const detail = data?.data;

  if (isFetching) {
    return (
      <div className="flex justify-center items-center py-20 min-h-[50vh]">
        <SpinLoader />
      </div>
    );
  }

  if (isError || !detail) {
    return (
      <div className="space-y-6">
        <div className="p-10 text-center py-20">
          <p className="text-[#6B6D75] text-base mb-4">
            {(error as { data?: { error?: { message?: string } } })?.data?.error?.message ||
              'Customer not found.'}
          </p>
          <button
            onClick={() => navigate('/admin/customers')}
            className="text-[#1668D6] font-medium hover:underline cursor-pointer"
          >
            ← Back to customers
          </button>
        </div>
      </div>
    );
  }

  const { customer, summary } = detail;
  const isBlocked = customer.accountStatus === 'SUSPENDED';

  const handleSendMessage = async () => {
    const res = await tryCatchWrapper(
      createConversation,
      { body: { kind: 'DIRECT', participants: [customer._id] } },
      { showToast: false },
    );
    if (res?.success) navigate(`/admin/messages?conversationId=${res.data.data._id}`);
  };

  const handleToggleBlock = async () => {
    const reason = isBlocked ? undefined : window.prompt('Reason for blocking this customer?') || undefined;
    if (!isBlocked && reason === undefined) return;
    await tryCatchWrapper(
      setCustomerStatus,
      {
        params: { id: customer._id },
        body: { accountStatus: isBlocked ? 'APPROVED' : 'SUSPENDED', reason },
      },
      {
        toastLoadingMessage: isBlocked ? 'Unblocking customer...' : 'Blocking customer...',
        toastSuccessMessage: isBlocked ? 'Customer unblocked' : 'Customer blocked',
      }
    );
  };

  return (
    <div className="space-y-6">

      <Container className="py-10 space-y-6">
        <div className="flex items-center gap-2 text-xs text-[#6B6D75]">
          <button
            onClick={() => navigate('/admin/customers')}
            className="hover:text-[#1668D6] transition-colors flex items-center gap-1 cursor-pointer font-medium text-[#1668D6]"
          >
            <ArrowLeft className="size-3.5" /> Customers
          </button>
          <span>/</span>
          <span className="text-[#1A1A1E] font-medium">{customer.name}</span>
        </div>

        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <div className="w-14 h-14 rounded-full bg-[#E8F1FC] text-[#1668D6] font-bold text-lg flex items-center justify-center shrink-0">
              {initialsOf(customer.name)}
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-2xl font-bold text-[#1A1A1E] tracking-tight">{customer.name}</h1>
                {isBlocked && (
                  <span className="bg-[#FDECEC] text-[#D6493C] text-xs font-medium px-2.5 py-0.5 rounded-full">
                    Blocked
                  </span>
                )}
              </div>
              <p className="text-xs text-[#6B6D75] mt-1">
                {summary.customerType === 'BUSINESS' ? 'Business' : 'Residential'} · {summary.area || '—'}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2.5">
            <Button
              type="button"
              variant="outline"
              onClick={handleToggleBlock}
              disabled={isUpdatingStatus}
              className={cn(
                'flex items-center gap-2 text-xs font-medium rounded-lg px-4 py-2 h-auto cursor-pointer',
                isBlocked
                  ? 'border-[#E2E4E9] text-[#1A1A1E] hover:bg-gray-50'
                  : 'border-[#FDECEC] text-[#D6493C] hover:bg-[#FDECEC]/40'
              )}
            >
              {isBlocked ? <Unlock className="size-4" /> : <Lock className="size-4 text-[#D6493C]" />}
              {isBlocked ? 'Unblock' : 'Block'}
            </Button>
            <Button
              type="button"
              variant="outline"
              onClick={handleSendMessage}
              className="flex items-center gap-2 border-[#E2E4E9] text-xs font-medium text-[#1A1A1E] hover:bg-gray-50 rounded-lg px-4 py-2 h-auto cursor-pointer"
            >
              <MessageSquare className="size-4 text-[#6B6D75]" />
              Message
            </Button>
          </div>
        </div>

        <DraggableTabsWrap className="border-b border-[#E2E4E9] gap-8">
          {(['Overview', 'Pools', 'Visits', 'Money', 'Contracts'] as TabType[]).map((tab) => {
            const isActive = activeTab === tab;
            return (
              <button
                key={tab}
                type="button"
                onClick={() => setActiveTab(tab)}
                className={cn(
                  'pb-3 text-xs font-semibold cursor-pointer border-b-2 -mb-px transition-colors shrink-0 whitespace-nowrap',
                  isActive
                    ? 'border-[#1668D6] text-[#1668D6]'
                    : 'border-transparent text-[#6B6D75] hover:text-[#1A1A1E]'
                )}
              >
                {tab}
              </button>
            );
          })}
        </DraggableTabsWrap>

        <div>
          {activeTab === 'Overview' && <CustomerOverviewTab detail={detail} />}
          {activeTab === 'Pools' && <CustomerPoolsTab detail={detail} />}
          {activeTab === 'Visits' && <CustomerVisitsTab detail={detail} />}
          {activeTab === 'Money' && <CustomerMoneyTab detail={detail} />}
          {activeTab === 'Contracts' && <CustomerContractsTab detail={detail} />}
        </div>
      </Container>
    </div>
  );
}

import { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import SpinLoader from '@/Components/ui/CustomUi/SpinLoader';
import { Button } from '@/Components/ui/button';
import { MessageSquare, ArrowLeft, Lock, Unlock, Trash2, KeyRound } from 'lucide-react';
import SetPasswordModal from '@/Components/Customers/SetPasswordModal';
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
  useDeleteCustomerMutation,
} from '@/redux/features/customers/customersApi';
import { useGetMeQuery } from '@/redux/features/auth/authApi';
import ConfirmModal from '@/Components/ui/CustomUi/Modal/ConfirmModal';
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
  const [confirmDeleteOpen, setConfirmDeleteOpen] = useState(false);
  const [passwordOpen, setPasswordOpen] = useState(false);
  const { data: meRes } = useGetMeQuery();
  // Only ADMIN and MANAGER may delete an account (the API enforces it too).
  const canDelete = meRes?.data.role === 'ADMIN' || meRes?.data.role === 'MANAGER';

  const { data, isFetching, isError, error } = useGetCustomerByIdQuery(id as string, {
    skip: !id,
    refetchOnMountOrArgChange: true,
  });
  const [setCustomerStatus, { isLoading: isUpdatingStatus }] = useSetCustomerStatusMutation();
  const [deleteCustomer, { isLoading: isDeleting }] = useDeleteCustomerMutation();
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

  const handleDelete = async () => {
    const res = await tryCatchWrapper(
      deleteCustomer,
      { params: { id: customer._id } },
      {
        toastLoadingMessage: 'Deleting account...',
        toastSuccessMessage: 'Account deleted',
      }
    );
    if (res?.success) {
      setConfirmDeleteOpen(false);
      navigate('/admin/customers');
    }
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

        {customer.deletionRequestedAt && !customer.deletedAt && (
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 rounded-xl border border-[#F5C2C0] bg-[#FDECEC]/60 px-4 py-3">
            <p className="text-xs text-[#D6493C]">
              <span className="font-semibold">Deletion requested</span> on{' '}
              {new Date(customer.deletionRequestedAt).toLocaleDateString()}. The customer asked to delete this
              account.
            </p>
            {canDelete && (
              <Button
                type="button"
                onClick={() => setConfirmDeleteOpen(true)}
                className="bg-destructive hover:bg-destructive/90 text-white text-xs font-medium rounded-lg px-4 py-2 h-auto cursor-pointer"
              >
                Delete account
              </Button>
            )}
          </div>
        )}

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
            {/* ADMIN and MANAGER only (the API enforces it too). */}
            {canDelete && !customer.deletedAt && (
              <Button
                type="button"
                variant="outline"
                onClick={() => setPasswordOpen(true)}
                className="flex items-center gap-2 border-[#E2E4E9] text-xs font-medium text-[#1A1A1E] hover:bg-gray-50 rounded-lg px-4 py-2 h-auto cursor-pointer"
              >
                <KeyRound className="size-4 text-[#6B6D75]" />
                Set new password
              </Button>
            )}
            <Button
              type="button"
              variant="outline"
              onClick={handleSendMessage}
              className="flex items-center gap-2 border-[#E2E4E9] text-xs font-medium text-[#1A1A1E] hover:bg-gray-50 rounded-lg px-4 py-2 h-auto cursor-pointer"
            >
              <MessageSquare className="size-4 text-[#6B6D75]" />
              Message
            </Button>
            {canDelete && !customer.deletionRequestedAt && !customer.deletedAt && (
              <Button
                type="button"
                variant="outline"
                onClick={() => setConfirmDeleteOpen(true)}
                className="flex items-center gap-2 border-[#FDECEC] text-[#D6493C] hover:bg-[#FDECEC]/40 text-xs font-medium rounded-lg px-4 py-2 h-auto cursor-pointer"
              >
                <Trash2 className="size-4" />
                Delete account
              </Button>
            )}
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

      {passwordOpen && <SetPasswordModal customer={customer} onClose={() => setPasswordOpen(false)} />}
      <ConfirmModal
        open={confirmDeleteOpen}
        onCancel={() => setConfirmDeleteOpen(false)}
        currentRecord={customer}
        onConfirm={handleDelete}
        loading={isDeleting}
        iconPreset="delete"
        title="Delete this customer account?"
        description="The customer is signed out for good and their name, email, phone and photo are erased. Contracts, invoices and visit reports stay for billing history under Deleted customer. This cannot be undone."
        warningText="Refused while the customer has an open contract or an unpaid invoice. End or settle those first."
        confirmText="Delete account"
      />
    </div>
  );
}

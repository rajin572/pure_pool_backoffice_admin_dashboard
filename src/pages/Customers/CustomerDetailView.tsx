import { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import EmergencyBanner from '@/Components/ui/CustomUi/EmergencyBanner';
import SpinLoader from '@/Components/ui/CustomUi/SpinLoader';
import { Button } from '@/Components/ui/button';
import { MessageSquare, ArrowLeft } from 'lucide-react';
import { getCustomerById, DUMMY_MIRAMAR_HOTEL } from '@/Components/Customers/data';
import CustomerOverviewTab from '@/Components/Customers/CustomerOverviewTab';
import CustomerPoolsTab from '@/Components/Customers/CustomerPoolsTab';
import CustomerVisitsTab from '@/Components/Customers/CustomerVisitsTab';
import CustomerMoneyTab from '@/Components/Customers/CustomerMoneyTab';
import CustomerContractsTab from '@/Components/Customers/CustomerContractsTab';
import { cn } from '@/lib/utils';
import Container from '@/Components/ui/CustomUi/Container';
import DraggableTabsWrap from '@/Components/ui/CustomUi/DraggableTabsWrap';

// TODO: wire to RTK Query hooks once the endpoints exist:
/*
import {
  useGetCustomerByIdQuery,
  useUpdateCustomerMutation,
  useDeleteCustomerMutation,
} from '@/redux/features/customers/customersApi';
import tryCatchWrapper from '@/utils/tryCatchWrapper';
*/

type TabType = 'Overview' | 'Pools' | 'Visits' | 'Money' | 'Contracts';

export default function CustomerDetailView() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState<TabType>('Overview');

  // TODO: wire to RTK Query hooks once the endpoints exist:
  /*
  const { data, isFetching } = useGetCustomerByIdQuery(id as string, {
    skip: !id,
    refetchOnMountOrArgChange: true,
  });
  const [updateCustomer] = useUpdateCustomerMutation();
  const [deleteCustomer] = useDeleteCustomerMutation();
  const customer = data?.data;
  */

  const isFetching = false;
  const customer = (id ? getCustomerById(id) : null) || DUMMY_MIRAMAR_HOTEL;

  if (isFetching) {
    return (
      <div className="flex justify-center items-center py-20 min-h-[50vh]">
        <SpinLoader />
      </div>
    );
  }

  if (!customer) {
    return (
      <div className="space-y-6">
        <EmergencyBanner />
        <div className="p-10 text-center py-20">
          <p className="text-[#6B6D75] text-base mb-4">Customer not found.</p>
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

  const handleSendMessage = () => {
    navigate('/admin/messages');
  };

  return (
    <div className="space-y-6">
      <EmergencyBanner />

      <Container className="py-10 space-y-6">
        {/* Breadcrumb Navigation */}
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

        {/* Customer Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <div className="w-14 h-14 rounded-full bg-[#E8F1FC] text-[#1668D6] font-bold text-lg flex items-center justify-center shrink-0">
              {customer.initials}
            </div>
            <div>
              <h1 className="text-2xl font-bold text-[#1A1A1E] tracking-tight">{customer.name}</h1>
              <p className="text-xs text-[#6B6D75] mt-1">
                {customer.type} · {customer.area}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2.5">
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

        {/* Main Tabs Navigation */}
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

        {/* Tab Contents */}
        <div>
          {activeTab === 'Overview' && <CustomerOverviewTab customer={customer} />}
          {activeTab === 'Pools' && <CustomerPoolsTab customer={customer} />}
          {activeTab === 'Visits' && <CustomerVisitsTab customer={customer} />}
          {activeTab === 'Money' && <CustomerMoneyTab customer={customer} />}
          {activeTab === 'Contracts' && <CustomerContractsTab customer={customer} />}
        </div>
      </Container>
    </div>
  );
}

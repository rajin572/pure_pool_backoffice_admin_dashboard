import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import PageWraper from '@/Components/ui/CustomUi/PageWraper';
import ReuseSearchInput from '@/Components/ui/CustomUi/ReuseForm/ReuseSearchInput';
import ReusableTable, { Column } from '@/Components/ui/CustomUi/ReuseableTable';
import EmergencyBanner from '@/Components/ui/CustomUi/EmergencyBanner';
import SpinLoader from '@/Components/ui/CustomUi/SpinLoader';
import Tag from '@/Components/ui/CustomUi/ReuseTag';
import { ICustomerItem } from '@/types';
import { DUMMY_CUSTOMERS } from '@/Components/Customers/data';
import { Eye } from 'lucide-react';

// TODO: wire to useGetCustomersQuery once the endpoint exists:
/*
import { useGetCustomersQuery } from '@/redux/features/customers/customersApi';
*/

export default function CustomersPage() {
  const navigate = useNavigate();
  const [_search, setSearch] = useState('');
  const [showBlockedOnly, setShowBlockedOnly] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const limit = 10;

  // TODO: wire to useGetCustomersQuery once the endpoint exists:
  /*
  const { data, isFetching } = useGetCustomersQuery(
    {
      page: currentPage,
      limit,
      searchTerm: _search.length > 0 ? _search : undefined,
      isBlocked: showBlockedOnly ? true : undefined,
    },
    { refetchOnMountOrArgChange: true }
  );
  const items = data?.data?.data ?? [];
  const total = data?.data?.meta?.total ?? 0;
  */

  const isFetching = false;
  const items = DUMMY_CUSTOMERS;
  const total = items.length;

  const columns: Column<ICustomerItem>[] = [
    {
      header: 'NAME',
      accessorKey: 'name',
      headerClassName: '!text-xs !font-medium !text-[#6B6D75] !bg-white py-3.5 pl-6',
      cellClassName: 'pl-6 py-4',
      render: (_, row) => (
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-full bg-[#E8F1FC] text-[#1668D6] font-semibold text-xs flex items-center justify-center shrink-0">
            {row.initials}
          </div>
          <span className="font-semibold text-xs text-[#1A1A1E]">{row.name}</span>
        </div>
      ),
    },
    {
      header: 'TYPE',
      accessorKey: 'type',
      headerClassName: '!text-xs !font-medium !text-[#6B6D75] !bg-white py-3.5',
      cellClassName: 'py-4 text-xs text-[#6B6D75]',
      render: (val) => <span>{val}</span>,
    },
    {
      header: 'POOLS',
      accessorKey: 'poolsCount',
      headerClassName: '!text-xs !font-medium !text-[#6B6D75] !bg-white py-3.5',
      cellClassName: 'py-4 text-xs text-[#6B6D75]',
      render: (val) => <span>{val}</span>,
    },
    {
      header: 'AREA',
      accessorKey: 'area',
      headerClassName: '!text-xs !font-medium !text-[#6B6D75] !bg-white py-3.5',
      cellClassName: 'py-4 text-xs text-[#6B6D75]',
      render: (val) => <span>{val}</span>,
    },
    {
      header: 'BILLING',
      accessorKey: 'billingPlan',
      headerClassName: '!text-xs !font-medium !text-[#6B6D75] !bg-white py-3.5',
      cellClassName: 'py-4 text-xs text-[#6B6D75]',
      render: (val) => <span>{val}</span>,
    },
    {
      header: 'CONTRACT',
      accessorKey: 'contractStatus',
      headerClassName: '!text-xs !font-medium !text-[#6B6D75] !bg-white py-3.5',
      cellClassName: 'py-4 text-xs',
      render: (val) => {
        if (val === 'Ending soon') {
          return (
            <Tag className="bg-[#FFF4E5] text-[#B54708] font-medium text-xs rounded-full px-2.5 py-0.5 border-0">
              Ending soon
            </Tag>
          );
        }
        return <span className="text-[#6B6D75] text-xs">{val}</span>;
      },
    },
    {
      header: 'PAYMENT',
      accessorKey: 'paymentStatus',
      headerClassName: '!text-xs !font-medium !text-[#6B6D75] !bg-white py-3.5',
      cellClassName: 'py-4 text-xs',
      render: (val) => {
        if (val === 'Overdue') {
          return (
            <Tag className="bg-[#FDECEC] text-[#D6493C] font-medium text-xs rounded-full px-2.5 py-0.5 border-0">
              Overdue
            </Tag>
          );
        }
        return <span className="text-[#6B6D75] text-xs">{val}</span>;
      },
    },
    {
      header: 'LAST VISIT',
      accessorKey: 'lastVisit',
      headerClassName: '!text-xs !font-medium !text-[#6B6D75] !bg-white py-3.5',
      cellClassName: 'py-4 text-xs text-[#6B6D75]',
      render: (val) => <span>{val}</span>,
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
            navigate(`/admin/customers/${row.id}`);
          }}
          className="text-[#8C8E96] hover:text-[#1668D6] p-1.5 rounded-md hover:bg-gray-100 transition-colors cursor-pointer"
          title="View Customer Details"
        >
          <Eye className="size-4" />
        </button>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <EmergencyBanner />

      <PageWraper title="Customers" description="Your customers and their pools">
        <div className="space-y-4">
          {/* Header Controls */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            {/* Show blocked only checkbox */}
            <label className="flex items-center gap-2 cursor-pointer select-none text-xs text-[#6B6D75]">
              <input
                type="checkbox"
                checked={showBlockedOnly}
                onChange={(e) => setShowBlockedOnly(e.target.checked)}
                className="rounded border-[#E2E4E9] text-[#1668D6] focus:ring-[#1668D6] size-4"
              />
              Show blocked only
            </label>

            <ReuseSearchInput
              className="w-full sm:w-64"
              placeholder="Search customers..."
              setSearch={setSearch}
              setPage={setCurrentPage}
            />
          </div>

          {/* Customer Table */}
          {isFetching ? (
            <div className="py-20 flex justify-center">
              <SpinLoader />
            </div>
          ) : (
            <div className="bg-white rounded-xl border border-[#E2E4E9] overflow-hidden shadow-xs">
              <ReusableTable
                data={items}
                columns={columns}
                scroll={false}
                onRowClick={(row) => navigate(`/admin/customers/${row.id}`)}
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
    </div>
  );
}

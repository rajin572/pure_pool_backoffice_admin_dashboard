import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import PageWraper from '@/Components/ui/CustomUi/PageWraper';
import ReuseSearchInput from '@/Components/ui/CustomUi/ReuseForm/ReuseSearchInput';
import ReusableTable, { Column } from '@/Components/ui/CustomUi/ReuseableTable';
import SpinLoader from '@/Components/ui/CustomUi/SpinLoader';
import Tag from '@/Components/ui/CustomUi/ReuseTag';
import { ICustomerListItem } from '@/types';
import { useGetCustomersQuery } from '@/redux/features/customers/customersApi';
import { Eye } from 'lucide-react';

const initialsOf = (name: string) =>
  name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase())
    .join('') || '?';

export default function CustomersPage() {
  const navigate = useNavigate();
  const [search, setSearch] = useState('');
  const [showBlockedOnly, setShowBlockedOnly] = useState(false);
  const [deletionOnly, setDeletionOnly] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const limit = 10;

  const { data, isFetching, isError, error } = useGetCustomersQuery(
    {
      page: currentPage,
      limit,
      search: search.length > 0 ? search : undefined,
      blocked: showBlockedOnly ? true : undefined,
      deletionRequested: deletionOnly ? true : undefined,
    },
    { refetchOnMountOrArgChange: true }
  );
  const items = data?.data ?? [];
  const total = data?.meta?.total ?? 0;

  const columns: Column<ICustomerListItem>[] = [
    {
      header: 'NAME',
      accessorKey: 'name',
      headerClassName: '!text-xs !font-medium !text-[#6B6D75] !bg-white py-3.5 pl-6',
      cellClassName: 'pl-6 py-4',
      render: (_, row) => (
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-full bg-[#E8F1FC] text-[#1668D6] font-semibold text-xs flex items-center justify-center shrink-0">
            {initialsOf(row.name)}
          </div>
          <div>
            <span className="font-semibold text-xs text-[#1A1A1E] block">
              {row.name}
              {row.deletionRequestedAt && (
                <Tag className="ml-2 bg-[#FDECEC] text-[#D6493C] font-medium text-[10px] rounded-full px-2 py-0.5 border-0">
                  Deletion requested
                </Tag>
              )}
            </span>
            <span className="text-[11px] text-[#8C8E96]">{row.email}</span>
          </div>
        </div>
      ),
    },
    {
      header: 'TYPE',
      accessorKey: 'customerType',
      headerClassName: '!text-xs !font-medium !text-[#6B6D75] !bg-white py-3.5',
      cellClassName: 'py-4 text-xs text-[#6B6D75]',
      render: (val) => <span>{val === 'BUSINESS' ? 'Business' : 'Residential'}</span>,
    },
    {
      header: 'POOLS',
      accessorKey: 'poolCount',
      headerClassName: '!text-xs !font-medium !text-[#6B6D75] !bg-white py-3.5',
      cellClassName: 'py-4 text-xs text-[#6B6D75]',
      render: (val) => <span>{val}</span>,
    },
    {
      header: 'AREA',
      accessorKey: 'area',
      headerClassName: '!text-xs !font-medium !text-[#6B6D75] !bg-white py-3.5',
      cellClassName: 'py-4 text-xs text-[#6B6D75]',
      render: (val) => <span>{val || '—'}</span>,
    },
    {
      header: 'BILLING',
      accessorKey: 'billing',
      headerClassName: '!text-xs !font-medium !text-[#6B6D75] !bg-white py-3.5',
      cellClassName: 'py-4 text-xs text-[#6B6D75]',
      render: (val) => <span>{(val as ICustomerListItem['billing'])?.label || '—'}</span>,
    },
    {
      header: 'CONTRACT',
      accessorKey: 'contractStatus',
      headerClassName: '!text-xs !font-medium !text-[#6B6D75] !bg-white py-3.5',
      cellClassName: 'py-4 text-xs',
      render: (val) => {
        if (val === 'ENDING_SOON') {
          return (
            <Tag className="bg-[#FFF4E5] text-[#B54708] font-medium text-xs rounded-full px-2.5 py-0.5 border-0">
              Ending soon
            </Tag>
          );
        }
        return <span className="text-[#6B6D75] text-xs">{val === 'ACTIVE' ? 'Active' : val === 'NONE' ? '—' : String(val)}</span>;
      },
    },
    {
      header: 'PAYMENT',
      accessorKey: 'paymentStatus',
      headerClassName: '!text-xs !font-medium !text-[#6B6D75] !bg-white py-3.5',
      cellClassName: 'py-4 text-xs',
      render: (val) => {
        if (val === 'OVERDUE') {
          return (
            <Tag className="bg-[#FDECEC] text-[#D6493C] font-medium text-xs rounded-full px-2.5 py-0.5 border-0">
              Overdue
            </Tag>
          );
        }
        return <span className="text-[#6B6D75] text-xs">Up to date</span>;
      },
    },
    {
      header: 'LAST VISIT',
      accessorKey: 'lastVisitAt',
      headerClassName: '!text-xs !font-medium !text-[#6B6D75] !bg-white py-3.5',
      cellClassName: 'py-4 text-xs text-[#6B6D75]',
      render: (val) => <span>{val ? new Date(val as string).toLocaleDateString() : '—'}</span>,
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
            navigate(`/admin/customers/${row._id}`);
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

      <PageWraper title="Customers" description="Your customers and their pools">
        <div className="space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex flex-wrap items-center gap-x-5 gap-y-2">
              <label className="flex items-center gap-2 cursor-pointer select-none text-xs text-[#6B6D75]">
                <input
                  type="checkbox"
                  checked={showBlockedOnly}
                  onChange={(e) => {
                    setShowBlockedOnly(e.target.checked);
                    setCurrentPage(1);
                  }}
                  className="rounded border-[#E2E4E9] text-[#1668D6] focus:ring-[#1668D6] size-4"
                />
                Show blocked only
              </label>
              <label className="flex items-center gap-2 cursor-pointer select-none text-xs text-[#6B6D75]">
                <input
                  type="checkbox"
                  checked={deletionOnly}
                  onChange={(e) => {
                    setDeletionOnly(e.target.checked);
                    setCurrentPage(1);
                  }}
                  className="rounded border-[#E2E4E9] text-[#1668D6] focus:ring-[#1668D6] size-4"
                />
                Deletion requests only
              </label>
            </div>

            <ReuseSearchInput
              className="w-full sm:w-64"
              placeholder="Search customers..."
              setSearch={setSearch}
              setPage={setCurrentPage}
            />
          </div>

          {isFetching ? (
            <div className="py-20 flex justify-center">
              <SpinLoader />
            </div>
          ) : isError ? (
            <div className="py-20 text-center text-sm text-[#D6493C]">
              {(error as { data?: { error?: { message?: string } } })?.data?.error?.message ||
                'Could not load customers.'}
            </div>
          ) : items.length === 0 ? (
            <div className="py-20 text-center text-sm text-[#6B6D75]">No customers found.</div>
          ) : (
            <div className="bg-white rounded-xl border border-[#E2E4E9] overflow-hidden shadow-xs">
              <ReusableTable
                data={items}
                columns={columns}
                scroll={false}
                onRowClick={(row) => navigate(`/admin/customers/${row._id}`)}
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

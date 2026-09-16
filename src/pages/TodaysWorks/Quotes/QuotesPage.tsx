import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import PageWraper from '@/Components/ui/CustomUi/PageWraper';
import ReuseSearchInput from '@/Components/ui/CustomUi/ReuseForm/ReuseSearchInput';
import ReusableTable, { Column } from '@/Components/ui/CustomUi/ReuseableTable';
import EmergencyBanner from '@/Components/ui/CustomUi/EmergencyBanner';
import SpinLoader from '@/Components/ui/CustomUi/SpinLoader';
import { Eye } from 'lucide-react';
import { IQuote, IQuoteStatus } from '@/types';
import { getQuotesList } from '@/Components/Quotes/data';
import { cn } from '@/lib/utils';
import DraggableTabsWrap from '@/Components/ui/CustomUi/DraggableTabsWrap';

// TODO: wire to useGetQuotesQuery once the endpoint exists.
/*
import { useGetQuotesQuery } from '@/redux/features/quotes/quotesApi';
*/

const TAB_KEYS: IQuoteStatus[] = ['To price', 'Sent to customer', 'Accepted', 'Turned down'];

export default function QuotesPage() {
  const navigate = useNavigate();
  const [tab, setTab] = useState<IQuoteStatus>('To price');
  const [_search, setSearch] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const limit = 10;

  // TODO: wire to useGetQuotesQuery once the endpoint exists.
  /*
  const { data, isFetching } = useGetQuotesQuery(
    {
      page: currentPage,
      limit,
      searchTerm: _search.length > 0 ? _search : undefined,
      status: tab,
    },
    { refetchOnMountOrArgChange: true }
  );
  const items = data?.data?.data ?? [];
  const total = data?.data?.meta?.total ?? 0;
  */

  const isFetching = false;
  const quotesList = getQuotesList();
  const items = quotesList.filter((q) => q.status === tab);
  const total = items.length;

  const handleOpenQuote = (quote: IQuote) => {
    navigate(`/admin/quotes/${quote.id}`);
  };

  const baseColumns: Column<IQuote>[] = [
    {
      header: 'CUSTOMER',
      accessorKey: 'customer',
      headerClassName: '!text-xs !font-medium !text-[#6B6D75] !bg-white pl-6 py-3.5 uppercase tracking-wider',
      cellClassName: 'pl-6 py-4 text-sm font-medium text-[#16171A]',
      render: (val) => <span>{val}</span>,
    },
    {
      header: 'POOL',
      accessorKey: 'pool',
      headerClassName: '!text-xs !font-medium !text-[#6B6D75] !bg-white py-3.5 uppercase tracking-wider',
      cellClassName: 'py-4 text-sm text-[#6B6D75]',
      render: (val) => <span>{val}</span>,
    },
    {
      header: "WHAT'S NEEDED",
      accessorKey: 'what',
      headerClassName: '!text-xs !font-medium !text-[#6B6D75] !bg-white py-3.5 uppercase tracking-wider',
      cellClassName: 'py-4 text-sm text-[#3A3B40]',
      render: (val) => <span>{val}</span>,
    },
    {
      header: 'REPORTED BY',
      accessorKey: 'reporter',
      headerClassName: '!text-xs !font-medium !text-[#6B6D75] !bg-white py-3.5 uppercase tracking-wider',
      cellClassName: 'py-4 text-sm text-[#9A9CA3]',
      render: (val) => <span>{val}</span>,
    },
    {
      header: 'WAITING',
      accessorKey: 'waiting',
      headerClassName: '!text-xs !font-medium !text-[#6B6D75] !bg-white py-3.5 uppercase tracking-wider',
      cellClassName: 'py-4 text-sm text-[#9A9CA3] tabular-nums',
      render: (val) => <span>{val}</span>,
    },
  ];

  const columns: Column<IQuote>[] = [
    ...baseColumns,
    ...(tab !== 'To price'
      ? [
        {
          header: 'AMOUNT',
          accessorKey: 'amount' as keyof IQuote,
          headerClassName: '!text-xs !font-medium !text-[#6B6D75] !bg-white py-3.5 uppercase tracking-wider',
          cellClassName: 'py-4 text-sm font-medium text-[#16171A] tabular-nums',
          render: (val: unknown) => <span>{String(val || '')}</span>,
        } as Column<IQuote>,
      ]
      : []),
    {
      header: '',
      accessorKey: 'id',
      headerClassName: '!bg-white pr-6 py-3.5 text-right',
      cellClassName: 'pr-6 py-4 text-right',
      render: (_, row) => (
        <div className="flex items-center justify-end" onClick={(e) => e.stopPropagation()}>
          <button
            type="button"
            onClick={() => handleOpenQuote(row)}
            className="flex items-center justify-center rounded-lg cursor-pointer hover:bg-[#EAEAE8] transition-colors w-8 h-8 bg-[#F4F4F2] text-[#9A9CA3]"
            title="View details"
          >
            <Eye size={16} />
          </button>
        </div>
      ),
    },
  ];

  return (
    <>
      {/* Top Emergency Notification Banner */}
      <EmergencyBanner viewHref="/admin/emergency" />

      <PageWraper
        title="Quotes"
        description={<span className="text-[#6B6D75]">Repairs waiting to be priced and sent</span>}
      >
        {isFetching ? (
          <div className="py-20 flex justify-center">
            <SpinLoader />
          </div>
        ) : (
          <div className="flex flex-col gap-6">
            {/* Horizontal Underline Tabs matching design */}
            <DraggableTabsWrap className="gap-6 border-b border-[#E8E8E4]">
              {TAB_KEYS.map((t) => {
                const isActive = tab === t;
                const count = quotesList.filter((q) => q.status === t).length;
                return (
                  <button
                    key={t}
                    type="button"
                    onClick={() => setTab(t)}
                    className={cn(
                      'flex items-center gap-2 pb-3 text-sm font-medium transition-colors relative cursor-pointer shrink-0 whitespace-nowrap',
                      isActive ? 'text-[#16171A]' : 'text-[#6B6D75] hover:text-[#16171A]'
                    )}
                  >
                    <span>{t}</span>
                    <span
                      className={cn(
                        'text-xs px-2 py-0.5 rounded-full transition-colors',
                        isActive
                          ? 'bg-[#EEF4FD] text-[#1668D6] font-medium'
                          : 'bg-[#F4F4F2] text-[#9A9CA3] font-normal'
                      )}
                    >
                      {count}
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
                placeholder="Search quotes..."
                setSearch={setSearch}
                setPage={setCurrentPage}
                inputClassName="bg-[#F4F4F2] border-[#E8E8E4] rounded-xl h-11 text-sm placeholder:text-[#9A9CA3]"
              />
            </div>

            {/* Quotes Reusable Table */}
            <div className="bg-white rounded-2xl border border-[#E8E8E4] overflow-hidden shadow-sm">
              <ReusableTable
                data={items}
                columns={columns}
                scroll={false}
                headerClassName="!bg-white border-b border-[#E8E8E4]"
                onRowClick={(row) => handleOpenQuote(row)}
                pagination
                currentPage={currentPage}
                setCurrentPage={setCurrentPage}
                limit={limit}
                total={total}
              />
            </div>
          </div>
        )}
      </PageWraper>
    </>
  );
}

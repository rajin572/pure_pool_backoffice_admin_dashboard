import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import PageWraper from '@/Components/ui/CustomUi/PageWraper';
import ReusableTable, { Column } from '@/Components/ui/CustomUi/ReuseableTable';
import SpinLoader from '@/Components/ui/CustomUi/SpinLoader';
import { Eye } from 'lucide-react';
import { IQuote, TQuoteStatus, QUOTE_KIND_LABEL } from '@/types';
import { cn } from '@/lib/utils';
import DraggableTabsWrap from '@/Components/ui/CustomUi/DraggableTabsWrap';
import { useGetQuotesQuery } from '@/redux/features/quotes/quotesApi';
import NewQuoteModal from '@/Components/Quotes/NewQuoteModal';
import { Button } from '@/Components/ui/button';
import { Term } from '@/lib/translatedTerm';
import { Plus } from 'lucide-react';

const TAB_KEYS: TQuoteStatus[] = ['TO_PRICE', 'DRAFT', 'SENT', 'ACCEPTED', 'DECLINED', 'EXPIRED', 'CANCELLED'];
const TAB_LABELS: Record<TQuoteStatus, string> = {
  TO_PRICE: 'To price',
  DRAFT: 'Saved drafts',
  SENT: 'Sent to customer',
  ACCEPTED: 'Accepted',
  DECLINED: 'Turned down',
  EXPIRED: 'Expired',
  CANCELLED: 'Cancelled',
};

const nameOf = (v: { name: string } | string | undefined) => (v && typeof v === 'object' ? v.name : '—');

export default function QuotesPage() {
  const navigate = useNavigate();
  const [tab, setTab] = useState<TQuoteStatus>('TO_PRICE');
  const [currentPage, setCurrentPage] = useState(1);
  const [creating, setCreating] = useState(false);
  const limit = 10;

  const { data, isFetching, isError, error } = useGetQuotesQuery(
    { status: tab, page: currentPage, limit },
    { refetchOnMountOrArgChange: true }
  );
  const items = data?.data ?? [];
  const total = data?.meta?.total ?? 0;
  const counts = data?.meta?.counts ?? {};

  const handleOpenQuote = (quote: IQuote) => navigate(`/admin/quotes/${quote._id}`);

  const baseColumns: Column<IQuote>[] = [
    {
      header: 'CUSTOMER',
      accessorKey: 'customerId',
      headerClassName: '!text-xs !font-medium !text-[#6B6D75] !bg-white pl-6 py-3.5 uppercase tracking-wider',
      cellClassName: 'pl-6 py-4 text-sm font-medium text-[#16171A]',
      render: (val) => <span>{nameOf(val as never)}</span>,
    },
    {
      header: 'POOL',
      accessorKey: 'poolId',
      headerClassName: '!text-xs !font-medium !text-[#6B6D75] !bg-white py-3.5 uppercase tracking-wider',
      cellClassName: 'py-4 text-sm text-[#6B6D75]',
      render: (val) => <span>{nameOf(val as never)}</span>,
    },
    {
      header: "WHAT'S NEEDED",
      accessorKey: 'title',
      headerClassName: '!text-xs !font-medium !text-[#6B6D75] !bg-white py-3.5 uppercase tracking-wider',
      cellClassName: 'py-4 text-sm text-[#3A3B40]',
      render: (_, row) => <span>{row.title || row.replacementPart || row.affectedEquipment || QUOTE_KIND_LABEL[row.kind]}</span>,
    },
    {
      header: 'CREATED BY',
      accessorKey: 'createdBy',
      headerClassName: '!text-xs !font-medium !text-[#6B6D75] !bg-white py-3.5 uppercase tracking-wider',
      cellClassName: 'py-4 text-sm text-[#9A9CA3]',
      render: (val) => <span>{nameOf(val as never)}</span>,
    },
    {
      header: 'WAITING',
      accessorKey: 'waitingDays',
      headerClassName: '!text-xs !font-medium !text-[#6B6D75] !bg-white py-3.5 uppercase tracking-wider',
      cellClassName: 'py-4 text-sm text-[#9A9CA3] tabular-nums',
      render: (val) => <span>{val} day{val === 1 ? '' : 's'}</span>,
    },
  ];

  const columns: Column<IQuote>[] = [
    ...baseColumns,
    ...(tab !== 'TO_PRICE'
      ? [
          {
            header: 'AMOUNT',
            accessorKey: 'total' as keyof IQuote,
            headerClassName: '!text-xs !font-medium !text-[#6B6D75] !bg-white py-3.5 uppercase tracking-wider',
            cellClassName: 'py-4 text-sm font-medium text-[#16171A] tabular-nums',
            render: (val: unknown) => <span>{val ? `€${Number(val).toLocaleString()}` : '—'}</span>,
          } as Column<IQuote>,
        ]
      : []),
    {
      header: '',
      accessorKey: '_id',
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

      <PageWraper
        title={<Term>Quotes</Term>}
        description={
          <span className="text-[#6B6D75]">
            <Term>Quotes for plans, repairs and other services</Term>
          </span>
        }
        actions={
          <Button onClick={() => setCreating(true)}>
            <Plus size={16} />
            <Term>New quote</Term>
          </Button>
        }
      >
        <div className="flex flex-col gap-6">
          <DraggableTabsWrap className="gap-6 border-b border-[#E8E8E4]">
            {TAB_KEYS.map((t) => {
              const isActive = tab === t;
              return (
                <button
                  key={t}
                  type="button"
                  onClick={() => {
                    setTab(t);
                    setCurrentPage(1);
                  }}
                  className={cn(
                    'flex items-center gap-2 pb-3 text-sm font-medium transition-colors relative cursor-pointer shrink-0 whitespace-nowrap',
                    isActive ? 'text-[#16171A]' : 'text-[#6B6D75] hover:text-[#16171A]'
                  )}
                >
                  <span>{TAB_LABELS[t]}</span>
                  <span
                    className={cn(
                      'text-xs px-2 py-0.5 rounded-full transition-colors',
                      isActive ? 'bg-[#EEF4FD] text-[#1668D6] font-medium' : 'bg-[#F4F4F2] text-[#9A9CA3] font-normal'
                    )}
                  >
                    {counts[t] ?? 0}
                  </span>
                  {isActive && <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-[#1668D6] rounded-full" />}
                </button>
              );
            })}
          </DraggableTabsWrap>

          {isFetching ? (
            <div className="py-20 flex justify-center">
              <SpinLoader />
            </div>
          ) : isError ? (
            <div className="py-20 text-center text-sm text-[#D6493C]">
              {(error as { data?: { error?: { message?: string } } })?.data?.error?.message || 'Could not load quotes.'}
            </div>
          ) : items.length === 0 ? (
            <div className="py-20 text-center text-sm text-[#6B6D75]">
              <Term>No quotes in this state.</Term>
            </div>
          ) : (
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
          )}
        </div>
      </PageWraper>
      {creating && <NewQuoteModal onClose={() => setCreating(false)} />}
    </>
  );
}

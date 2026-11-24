import { useState } from 'react';
import { ICustomerDetail, ICustomerInvoice, ICustomerQuote } from '@/types';
import ReusableTable, { Column } from '@/Components/ui/CustomUi/ReuseableTable';
import Tag from '@/Components/ui/CustomUi/ReuseTag';
import DraggableTabsWrap from '@/Components/ui/CustomUi/DraggableTabsWrap';
import { cn } from '@/lib/utils';

interface Props {
  detail: ICustomerDetail;
}

type MoneySubTab = 'Invoices' | 'Quotes';

export default function CustomerMoneyTab({ detail }: Props) {
  const { invoices, quotes, summary } = detail;
  const [subTab, setSubTab] = useState<MoneySubTab>('Invoices');
  const [currentPage, setCurrentPage] = useState(1);
  const limit = 10;

  const invoiceColumns: Column<ICustomerInvoice>[] = [
    {
      header: 'Invoice',
      accessorKey: 'number',
      headerClassName: '!text-xs !font-medium !text-[#6B6D75] !bg-white py-3.5 pl-6',
      cellClassName: 'pl-6 py-4 text-xs font-semibold text-[#1668D6]',
      render: (val) => <span>{val || '—'}</span>,
    },
    {
      header: 'Date',
      accessorKey: 'createdAt',
      headerClassName: '!text-xs !font-medium !text-[#6B6D75] !bg-white py-3.5',
      cellClassName: 'py-4 text-xs text-[#6B6D75]',
      render: (val) => <span>{new Date(val as string).toLocaleDateString()}</span>,
    },
    {
      header: 'Amount',
      accessorKey: 'total',
      headerClassName: '!text-xs !font-medium !text-[#6B6D75] !bg-white py-3.5',
      cellClassName: 'py-4 text-xs font-semibold text-[#1A1A1E]',
      render: (val) => <span>€{Number(val).toLocaleString()}</span>,
    },
    {
      header: 'Status',
      accessorKey: 'status',
      headerClassName: '!text-xs !font-medium !text-[#6B6D75] !bg-white py-3.5 pr-6',
      cellClassName: 'py-4 pr-6 text-xs',
      render: (val) => (
        <Tag
          className={cn(
            'font-medium text-xs rounded-full px-2.5 py-0.5 border-0',
            val === 'ISSUED' ? 'bg-[#FFF4E5] text-[#B54708]' : 'bg-[#E8F8F0] text-[#0F9F6E]'
          )}
        >
          {String(val)}
        </Tag>
      ),
    },
  ];

  const quoteColumns: Column<ICustomerQuote>[] = [
    {
      header: 'Quote',
      accessorKey: 'number',
      headerClassName: '!text-xs !font-medium !text-[#6B6D75] !bg-white py-3.5 pl-6',
      cellClassName: 'pl-6 py-4 text-xs font-semibold text-[#1668D6]',
      render: (val) => <span>{val || '—'}</span>,
    },
    {
      header: 'Date',
      accessorKey: 'createdAt',
      headerClassName: '!text-xs !font-medium !text-[#6B6D75] !bg-white py-3.5',
      cellClassName: 'py-4 text-xs text-[#6B6D75]',
      render: (val) => <span>{new Date(val as string).toLocaleDateString()}</span>,
    },
    {
      header: 'For',
      accessorKey: 'title',
      headerClassName: '!text-xs !font-medium !text-[#6B6D75] !bg-white py-3.5',
      cellClassName: 'py-4 text-xs text-[#1A1A1E]',
      render: (val) => <span>{val || '—'}</span>,
    },
    {
      header: 'Status',
      accessorKey: 'status',
      headerClassName: '!text-xs !font-medium !text-[#6B6D75] !bg-white py-3.5 pr-6',
      cellClassName: 'py-4 pr-6 text-xs',
      render: (val) => {
        const isAccepted = val === 'ACCEPTED';
        return (
          <Tag
            className={cn(
              'font-medium text-xs rounded-full px-2.5 py-0.5 border-0',
              isAccepted ? 'bg-[#E8F8F0] text-[#0F9F6E]' : 'bg-[#FFF4E5] text-[#B54708]'
            )}
          >
            {String(val)}
          </Tag>
        );
      },
    },
  ];

  return (
    <div className="space-y-4">
      <div className="bg-white rounded-xl border border-[#E2E4E9] p-5 shadow-xs">
        <div className="text-lg font-bold text-[#1A1A1E] mb-1">{summary.plan?.name || 'No active plan'}</div>
        {summary.plan && (
          <div className="text-xs text-[#6B6D75] mb-0.5">€{summary.plan.annualPrice.toLocaleString()} per year</div>
        )}
        {summary.plan?.renewsAt && (
          <div className="text-xs text-[#8C8E96]">
            Renews {new Date(summary.plan.renewsAt).toLocaleDateString()}
          </div>
        )}
      </div>

      <div className="bg-white rounded-xl border border-[#E2E4E9] overflow-hidden shadow-xs">
        <DraggableTabsWrap className="border-b border-[#E2E4E9] px-4 sm:px-6 pt-4 gap-6 bg-white">
          {(['Invoices', 'Quotes'] as MoneySubTab[]).map((tab) => {
            const isActive = subTab === tab;
            return (
              <button
                key={tab}
                type="button"
                onClick={() => setSubTab(tab)}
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

        {subTab === 'Invoices' ? (
          invoices.length === 0 ? (
            <div className="py-16 text-center text-sm text-[#6B6D75]">No invoices yet.</div>
          ) : (
            <ReusableTable
              data={invoices}
              columns={invoiceColumns}
              pagination={invoices.length > limit}
              currentPage={currentPage}
              setCurrentPage={setCurrentPage}
              limit={limit}
              total={invoices.length}
            />
          )
        ) : quotes.length === 0 ? (
          <div className="py-16 text-center text-sm text-[#6B6D75]">No quotes yet.</div>
        ) : (
          <ReusableTable
            data={quotes}
            columns={quoteColumns}
            pagination={quotes.length > limit}
            currentPage={currentPage}
            setCurrentPage={setCurrentPage}
            limit={limit}
            total={quotes.length}
          />
        )}
      </div>
    </div>
  );
}

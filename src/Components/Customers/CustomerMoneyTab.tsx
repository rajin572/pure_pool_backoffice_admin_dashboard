import { useState } from 'react';
import { ICustomerDetail, ICustomerInvoice, ICustomerQuote } from '@/types';
import ReusableTable, { Column } from '@/Components/ui/CustomUi/ReuseableTable';
import Tag from '@/Components/ui/CustomUi/ReuseTag';
import DraggableTabsWrap from '@/Components/ui/CustomUi/DraggableTabsWrap';
import { cn } from '@/lib/utils';

interface Props {
  customer: ICustomerDetail;
}

type MoneySubTab = 'Invoices' | 'Quotes';

export default function CustomerMoneyTab({ customer }: Props) {
  const [subTab, setSubTab] = useState<MoneySubTab>('Invoices');
  const [currentPage, setCurrentPage] = useState(1);
  const limit = 10;

  const invoiceColumns: Column<ICustomerInvoice>[] = [
    {
      header: 'Invoice',
      accessorKey: 'invoice',
      headerClassName: '!text-xs !font-medium !text-[#6B6D75] !bg-white py-3.5 pl-6',
      cellClassName: 'pl-6 py-4 text-xs font-semibold text-[#1668D6]',
      render: (val) => <span>{val}</span>,
    },
    {
      header: 'Date',
      accessorKey: 'date',
      headerClassName: '!text-xs !font-medium !text-[#6B6D75] !bg-white py-3.5',
      cellClassName: 'py-4 text-xs text-[#6B6D75]',
      render: (val) => <span>{val}</span>,
    },
    {
      header: 'For',
      accessorKey: 'for',
      headerClassName: '!text-xs !font-medium !text-[#6B6D75] !bg-white py-3.5',
      cellClassName: 'py-4 text-xs text-[#1A1A1E]',
      render: (val) => <span>{val}</span>,
    },
    {
      header: 'Amount',
      accessorKey: 'amount',
      headerClassName: '!text-xs !font-medium !text-[#6B6D75] !bg-white py-3.5',
      cellClassName: 'py-4 text-xs font-semibold text-[#1A1A1E]',
      render: (val) => <span>{val}</span>,
    },
    {
      header: 'Status',
      accessorKey: 'status',
      headerClassName: '!text-xs !font-medium !text-[#6B6D75] !bg-white py-3.5 pr-6',
      cellClassName: 'py-4 pr-6 text-xs',
      render: (val) => (
        <Tag className="bg-[#E8F8F0] text-[#0F9F6E] font-medium text-xs rounded-full px-2.5 py-0.5 border-0">
          {val}
        </Tag>
      ),
    },
  ];

  const quoteColumns: Column<ICustomerQuote>[] = [
    {
      header: 'Quote',
      accessorKey: 'quoteNumber',
      headerClassName: '!text-xs !font-medium !text-[#6B6D75] !bg-white py-3.5 pl-6',
      cellClassName: 'pl-6 py-4 text-xs font-semibold text-[#1668D6]',
      render: (val) => <span>{val}</span>,
    },
    {
      header: 'Date',
      accessorKey: 'date',
      headerClassName: '!text-xs !font-medium !text-[#6B6D75] !bg-white py-3.5',
      cellClassName: 'py-4 text-xs text-[#6B6D75]',
      render: (val) => <span>{val}</span>,
    },
    {
      header: 'For',
      accessorKey: 'for',
      headerClassName: '!text-xs !font-medium !text-[#6B6D75] !bg-white py-3.5',
      cellClassName: 'py-4 text-xs text-[#1A1A1E]',
      render: (val) => <span>{val}</span>,
    },
    {
      header: 'Amount',
      accessorKey: 'amount',
      headerClassName: '!text-xs !font-medium !text-[#6B6D75] !bg-white py-3.5',
      cellClassName: 'py-4 text-xs font-semibold text-[#1A1A1E]',
      render: (val) => <span>{val}</span>,
    },
    {
      header: 'Status',
      accessorKey: 'status',
      headerClassName: '!text-xs !font-medium !text-[#6B6D75] !bg-white py-3.5 pr-6',
      cellClassName: 'py-4 pr-6 text-xs',
      render: (val) => {
        const isAccepted = val === 'Accepted';
        return (
          <Tag
            className={cn(
              'font-medium text-xs rounded-full px-2.5 py-0.5 border-0',
              isAccepted ? 'bg-[#E8F8F0] text-[#0F9F6E]' : 'bg-[#FFF4E5] text-[#B54708]'
            )}
          >
            {val}
          </Tag>
        );
      },
    },
  ];

  return (
    <div className="space-y-4">
      {/* Plan Summary Card */}
      <div className="bg-white rounded-xl border border-[#E2E4E9] p-5 shadow-xs">
        <div className="text-lg font-bold text-[#1A1A1E] mb-1">{customer.billing.plan}</div>
        <div className="text-xs text-[#6B6D75] mb-0.5">
          {customer.invoices[0]?.amount || '€2,640'} per year
        </div>
        <div className="text-xs text-[#8C8E96]">Renews 1 January 2027</div>
      </div>

      {/* Tables Card with Subtabs */}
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
          <ReusableTable
            data={customer.invoices}
            columns={invoiceColumns}
            pagination={customer.invoices.length > limit}
            currentPage={currentPage}
            setCurrentPage={setCurrentPage}
            limit={limit}
            total={customer.invoices.length}
          />
        ) : (
          <ReusableTable
            data={customer.quotes}
            columns={quoteColumns}
            pagination={customer.quotes.length > limit}
            currentPage={currentPage}
            setCurrentPage={setCurrentPage}
            limit={limit}
            total={customer.quotes.length}
          />
        )}
      </div>
    </div>
  );
}


import { useState } from 'react'
import PageWraper from '@/Components/ui/CustomUi/PageWraper'
import ReuseTabs from '@/Components/ui/CustomUi/ReuseTabs'
import ReusableTable from '@/Components/ui/CustomUi/ReuseableTable'
import StatusBadge from '@/Components/Shared/StatusBadge'
import { QuotePricingView } from '@/Components/Quotes/QuotePricingView'
import { SentQuoteView } from '@/Components/Quotes/SentQuoteView'
import { quotes } from '@/Components/Quotes/data'
import { Input } from '@/Components/ui/input'
import { Search } from 'lucide-react'
import ReuseableSheet from '@/Components/ui/CustomUi/ReuseableSheet'

// Assuming EyeButton was missing, recreate it here for simplicity
function EyeButton({ onClick }: { onClick: () => void }) {
  return (
    <button onClick={onClick} className="flex items-center justify-center transition-colors cursor-pointer rounded-lg hover:bg-gray-200" style={{ width: 32, height: 32, color: '#9A9CA3' }}>
      <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
        <path d="M1.333 8C1.333 8 4 2.667 8 2.667C12 2.667 14.667 8 14.667 8C14.667 8 12 13.333 8 13.333C4 13.333 1.333 8 1.333 8Z" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
        <circle cx="8" cy="8" r="2.667" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    </button>
  )
}

const tabKeys = ['To price', 'Sent to customer', 'Accepted', 'Turned down']

export default function QuotesPage() {
  const [tab, setTab] = useState('To price')
  const [search, setSearch] = useState('')
  const [openId, setOpenId] = useState<number | null>(null)

  const filtered = quotes
    .filter((q) => q.status === tab)
    .filter((q) => search === '' || q.customer.toLowerCase().includes(search.toLowerCase()))

  const openQuote = openId !== null ? quotes.find((x) => x.id === openId)! : null

  const columns = [
    {
      header: 'Customer',
      accessorKey: 'customer' as keyof typeof quotes[0],
      render: (val: any, row: typeof quotes[0]) => (
        <span className="font-medium text-base-color">{row.customer}</span>
      )
    },
    {
      header: 'Pool',
      accessorKey: 'pool' as keyof typeof quotes[0],
      render: (val: any, row: typeof quotes[0]) => (
        <span className="text-[#6B6D75]">{row.pool}</span>
      )
    },
    {
      header: "What's needed",
      accessorKey: 'what' as keyof typeof quotes[0],
      render: (val: any, row: typeof quotes[0]) => (
        <span className="text-[#3A3B40]">{row.what}</span>
      )
    },
    {
      header: 'Reported by',
      accessorKey: 'reporter' as keyof typeof quotes[0],
      render: (val: any, row: typeof quotes[0]) => (
        <span className="text-[#9A9CA3]">{row.reporter}</span>
      )
    },
    {
      header: 'Waiting',
      accessorKey: 'waiting' as keyof typeof quotes[0],
      render: (val: any, row: typeof quotes[0]) => (
        <span className="text-[#9A9CA3] tabular-nums">{row.waiting}</span>
      )
    }
  ]

  if (tab !== 'To price') {
    columns.push({
      header: 'Amount',
      accessorKey: 'amount' as keyof typeof quotes[0],
      render: (val: any, row: typeof quotes[0]) => (
        <span className="font-medium text-base-color tabular-nums">{row.amount || ''}</span>
      )
    })
  }

  columns.push({
    header: '',
    accessorKey: 'id' as keyof typeof quotes[0],
    render: (val: any, row: typeof quotes[0]) => (
      <div className="flex items-center gap-2 justify-end" onClick={(e) => e.stopPropagation()}>
        {tab === 'To price' && (
          <button
            onClick={() => setOpenId(row.id)}
            className="text-xs font-medium px-3 rounded-lg cursor-pointer transition-colors hover:bg-[#D0E3F9]"
            style={{ height: 32, backgroundColor: '#EEF4FD', color: '#1668D6', border: '1px solid #D0E3F9' }}
          >
            Price it
          </button>
        )}
        {tab === 'Sent to customer' && <StatusBadge label="Awaiting" status="grey" />}
        {tab === 'Accepted' && <StatusBadge label="Accepted" status="green" />}
        {tab === 'Turned down' && <StatusBadge label="Turned down" status="red" />}
        <EyeButton onClick={() => setOpenId(row.id)} />
      </div>
    )
  })

  return (
    <PageWraper 
      title="Quotes" 
      description="Repairs waiting to be priced and sent"
    >
      <div className="flex flex-col gap-5">
        <ReuseTabs
          options={tabKeys.map((k) => ({ label: k, value: k, badge: quotes.filter((q) => q.status === k).length }))}
          value={tab}
          onChange={setTab}
        />
        
        <div className="relative max-w-md">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 size-4" />
          <Input 
            className="pl-10 h-11 bg-white rounded-xl border-[#E8E8E4] focus-visible:ring-1 focus-visible:ring-[#1668D6]"
            placeholder="Search quotes..." 
            value={search} 
            onChange={(e) => setSearch(e.target.value)} 
          />
        </div>

        <div className="rounded-2xl overflow-hidden border border-[#E8E8E4] bg-white">
          <ReusableTable 
            data={filtered}
            columns={columns}
            onRowClick={(row) => setOpenId(row.id)}
          />
        </div>
      </div>

      <ReuseableSheet 
        open={openId !== null} 
        onOpenChange={(val) => !val && setOpenId(null)} 
        title=""
        width="w-[500px]"
      >
        {openQuote && (
          <div className="-mt-10">
            {openQuote.status === 'To price' ? (
              <QuotePricingView quote={openQuote} onBack={() => setOpenId(null)} />
            ) : (
              <SentQuoteView quote={openQuote} onBack={() => setOpenId(null)} />
            )}
          </div>
        )}
      </ReuseableSheet>
    </PageWraper>
  )
}

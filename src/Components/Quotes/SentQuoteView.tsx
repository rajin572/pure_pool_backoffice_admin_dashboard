import { useState } from 'react'
import { quotes } from './data'
import { PhotosSection } from './PhotosSection'

export function SentQuoteView({ quote, onBack }: { quote: typeof quotes[0]; onBack: () => void }) {
  const [reminderSent, setReminderSent] = useState(false)

  const statusColor = quote.status === 'Accepted' ? '#0F9F6E' : quote.status === 'Turned down' ? '#D6493C' : '#C77A0A'
  const statusBg = quote.status === 'Accepted' ? '#ECFAF4' : quote.status === 'Turned down' ? '#FDF5F5' : '#FDF6EA'

  return (
    <div className="px-10 py-8">
      <div className="flex items-center gap-3 mb-6">
        <button onClick={onBack} className="text-sm font-medium cursor-pointer" style={{ color: '#1668D6' }}>← Quotes</button>
        <span style={{ color: '#D6D6D0' }}>/</span>
        <span className="text-sm" style={{ color: '#9A9CA3' }}>{quote.what}</span>
      </div>

      <div className="grid gap-6" style={{ gridTemplateColumns: '1fr 400px', alignItems: 'start' }}>
        {/* Left — quote details */}
        <div className="rounded-xl overflow-hidden" style={{ border: '1px solid #E8E8E4', backgroundColor: '#FFFFFF' }}>
          <div className="px-6 py-5 flex items-start justify-between" style={{ borderBottom: '1px solid #E8E8E4' }}>
            <div>
              <h2 className="font-semibold" style={{ fontSize: 18, color: '#16171A' }}>{quote.what}</h2>
              <div className="text-sm mt-1" style={{ color: '#9A9CA3' }}>{quote.customer} · {quote.pool}</div>
              <div className="text-sm mt-0.5" style={{ color: '#9A9CA3' }}>Reported by {quote.reporter}</div>
            </div>
            <div className="rounded-lg px-3 py-1.5 text-sm font-medium" style={{ backgroundColor: statusBg, color: statusColor }}>
              {quote.status}
            </div>
          </div>
          <div className="px-6 py-5 space-y-5">
            <div className="grid grid-cols-3 gap-4">
              {[
                { label: 'Sent', value: '12 Aug 2026' },
                { label: 'Expires', value: '26 Aug 2026' },
                { label: 'Viewed by customer', value: 'Yes, 13 Aug' },
              ].map(({ label, value }) => (
                <div key={label} className="rounded-xl p-4" style={{ backgroundColor: '#F4F4F2' }}>
                  <div className="text-xs mb-0.5" style={{ color: '#9A9CA3' }}>{label}</div>
                  <div className="text-sm font-medium" style={{ color: '#16171A' }}>{value}</div>
                </div>
              ))}
            </div>
            <PhotosSection quoteId={quote.id} />
            <div>
              <div className="text-xs font-semibold uppercase tracking-wide mb-2" style={{ color: '#9A9CA3', letterSpacing: '0.07em' }}>Message to customer</div>
              <div className="text-sm p-4 rounded-xl" style={{ backgroundColor: '#FAFAF9', border: '1px solid #E8E8E4', color: '#3A3B40' }}>
                "Your pool filter needs replacing. The current one is no longer effective and is reducing the circulation efficiency. We recommend replacing it now before it causes further issues."
              </div>
            </div>
          </div>
        </div>

        {/* Right — prices */}
        <div className="rounded-xl overflow-hidden" style={{ border: '1px solid #E8E8E4', backgroundColor: '#FFFFFF' }}>
          <div className="px-6 py-5" style={{ borderBottom: '1px solid #E8E8E4' }}>
            <h2 className="font-semibold" style={{ fontSize: 16, color: '#16171A' }}>Quote breakdown</h2>
          </div>
          <div className="px-6 py-5">
            <table className="w-full mb-4" style={{ borderCollapse: 'collapse' }}>
              <thead>
                <tr style={{ borderBottom: '1px solid #E8E8E4' }}>
                  <th className="text-left text-xs font-medium pb-2" style={{ color: '#9A9CA3' }}>Description</th>
                  <th className="text-right text-xs font-medium pb-2 pr-2" style={{ color: '#9A9CA3' }}>Qty</th>
                  <th className="text-right text-xs font-medium pb-2" style={{ color: '#9A9CA3' }}>Total</th>
                </tr>
              </thead>
              <tbody>
                {[
                  { desc: 'Sand filter cartridge', qty: 1, total: 180 },
                  { desc: 'Filter housing seal', qty: 2, total: 28 },
                  { desc: 'Labour (1.5 hours)', qty: 1, total: 72 },
                  { desc: 'Disposal fee', qty: 1, total: 20 },
                ].map((line, i) => (
                  <tr key={i} style={{ borderBottom: '1px solid #E8E8E4' }}>
                    <td className="py-2.5 text-sm" style={{ color: '#3A3B40' }}>{line.desc}</td>
                    <td className="py-2.5 text-sm text-right pr-2 tabular" style={{ color: '#6B6D75' }}>{line.qty}</td>
                    <td className="py-2.5 text-sm text-right tabular font-medium" style={{ color: '#16171A' }}>€{line.total.toFixed(2)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
            <div className="space-y-1.5 pt-3 mb-6" style={{ borderTop: '1px solid #E8E8E4' }}>
              <div className="flex justify-between text-sm"><span style={{ color: '#6B6D75' }}>Subtotal</span><span className="tabular">€280.00</span></div>
              <div className="flex justify-between text-sm"><span style={{ color: '#6B6D75' }}>VAT 21%</span><span className="tabular">€58.80</span></div>
              <div className="flex justify-between text-sm font-semibold pt-1" style={{ borderTop: '1px solid #E8E8E4' }}><span>Total</span><span className="tabular">€338.80</span></div>
            </div>

            {/* Actions */}
            {quote.status === 'Sent to customer' && (
              <div className="space-y-2">
                {reminderSent ? (
                  <div className="text-center text-sm py-2 rounded-lg" style={{ backgroundColor: '#ECFAF4', color: '#0F9F6E' }}>
                    Reminder sent to {quote.customer}
                  </div>
                ) : (
                  <button onClick={() => setReminderSent(true)}
                    className="w-full text-sm font-medium rounded-lg cursor-pointer"
                    style={{ height: 40, backgroundColor: '#EEF4FD', color: '#1668D6', border: '1px solid #D0E3F9' }}>
                    Send a reminder
                  </button>
                )}
                <button className="w-full text-sm font-medium rounded-lg cursor-pointer" style={{ height: 40, backgroundColor: '#F4F4F2', color: '#3A3B40', border: '1px solid #E8E8E4' }}>
                  Change and resend
                </button>
                <button className="w-full text-sm font-medium rounded-lg cursor-pointer" style={{ height: 40, color: '#D6493C' }}>
                  Cancel
                </button>
              </div>
            )}
            {quote.status !== 'Sent to customer' && (
              <button onClick={onBack} className="w-full text-sm font-medium rounded-lg cursor-pointer" style={{ height: 40, backgroundColor: '#F4F4F2', color: '#3A3B40' }}>
                Back to quotes
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}

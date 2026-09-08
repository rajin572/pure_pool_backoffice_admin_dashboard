import { useState } from 'react'
import { quotes, DEFAULT_LINES } from './data'
import { PhotosSection } from './PhotosSection'

export function QuotePricingView({ quote, onBack }: { quote: typeof quotes[0]; onBack: () => void }) {
  const [lines, setLines] = useState(
    () => DEFAULT_LINES[quote.what]
      ? DEFAULT_LINES[quote.what].map((l) => ({ ...l }))
      : [{ desc: '', qty: '1', price: '' }]
  )
  const [message, setMessage] = useState(
    quote.techMessage
      ? `${quote.techMessage}\n\nWe can carry out the work at a time that suits you. The job usually takes about two hours.`
      : ''
  )
  const [validFor, setValidFor] = useState('14 days')
  const [startOn, setStartOn] = useState('19/09/2026')
  const [sent, setSent] = useState(false)
  const [msgError, setMsgError] = useState(false)

  const parsedLines = lines.map((l) => ({
    ...l,
    qtyNum: Math.max(1, parseInt(l.qty) || 0),
    priceNum: parseFloat(l.price) || 0,
  }))
  const anyUnpriced = parsedLines.some((l) => !l.qty.trim() || l.priceNum <= 0)
  const subtotal = parsedLines.reduce((s, l) => s + l.qtyNum * l.priceNum, 0)
  const vat = subtotal * 0.21
  const total = subtotal + vat

  const updateLine = (i: number, field: 'desc' | 'qty' | 'price', value: string) => {
    setLines((prev) => prev.map((l, idx) => idx === i ? { ...l, [field]: value } : l))
  }

  const handleSend = () => {
    if (!message.trim()) { setMsgError(true); return }
    if (anyUnpriced) return
    setMsgError(false)
    setSent(true)
  }

  if (sent) {
    return (
      <div className="px-10 py-8 flex items-center justify-center" style={{ minHeight: 400 }}>
        <div className="text-center">
          <div className="rounded-full flex items-center justify-center mx-auto mb-4" style={{ width: 56, height: 56, backgroundColor: '#ECFAF4' }}>
            <svg width="26" height="26" viewBox="0 0 26 26" fill="none"><path d="M6 13L11 18L20 8" stroke="#0F9F6E" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round"/></svg>
          </div>
          <div className="font-semibold text-lg mb-1" style={{ color: '#16171A' }}>Quote sent to {quote.customer}</div>
          <div className="text-sm mb-6" style={{ color: '#6B6D75' }}>They'll see it in their app and can accept or turn it down.</div>
          <button onClick={onBack} className="text-sm font-medium px-5 rounded-lg cursor-pointer" style={{ height: 40, backgroundColor: '#1668D6', color: '#ffffff' }}>Back to quotes</button>
        </div>
      </div>
    )
  }

  return (
    <div className="px-10 py-8">
      <div className="flex items-center gap-3 mb-6">
        <button onClick={onBack} className="text-sm font-medium cursor-pointer" style={{ color: '#1668D6' }}>← Quotes</button>
        <span style={{ color: '#D6D6D0' }}>/</span>
        <span className="text-sm" style={{ color: '#9A9CA3' }}>{quote.what}</span>
      </div>
      <div className="grid gap-6" style={{ gridTemplateColumns: '1fr 440px', alignItems: 'start' }}>
        {/* Left */}
        <div className="rounded-xl overflow-hidden" style={{ border: '1px solid #E8E8E4', backgroundColor: '#FFFFFF' }}>
          <div className="px-6 py-5" style={{ borderBottom: '1px solid #E8E8E4' }}>
            <h2 className="font-semibold" style={{ fontSize: 18, color: '#16171A' }}>{quote.what}</h2>
            <div className="text-sm mt-1" style={{ color: '#9A9CA3' }}>{quote.customer} · {quote.pool}</div>
            <div className="text-sm mt-0.5" style={{ color: '#9A9CA3' }}>Reported by {quote.reporter}, {quote.waiting} ago</div>
          </div>
          <div className="px-6 py-5 space-y-4">
            <div className="grid grid-cols-2 gap-4 text-sm">
              <div><div className="font-medium mb-0.5" style={{ color: '#9A9CA3', fontSize: 12 }}>PART NEEDED</div><div style={{ color: '#16171A' }}>AstralPool Victoria Plus pump</div></div>
              <div><div className="font-medium mb-0.5" style={{ color: '#9A9CA3', fontSize: 12 }}>HOW MANY</div><div style={{ color: '#16171A' }}>1</div></div>
              <div><div className="font-medium mb-0.5" style={{ color: '#9A9CA3', fontSize: 12 }}>TIME NEEDED</div><div style={{ color: '#16171A' }}>2 hours</div></div>
              <div><div className="font-medium mb-0.5" style={{ color: '#9A9CA3', fontSize: 12 }}>HOW URGENT</div><div style={{ color: '#16171A' }}>Should be done soon</div></div>
            </div>
            <PhotosSection quoteId={quote.id} />
            {quote.techNote && (
              <div>
                <div className="font-medium mb-1" style={{ color: '#9A9CA3', fontSize: 12 }}>NOTE TO THE OFFICE</div>
                <div className="text-sm p-3 rounded-lg" style={{ backgroundColor: '#F4F4F2', color: '#3A3B40' }}>"{quote.techNote}"</div>
              </div>
            )}
            {quote.techMessage && (
              <div>
                <div className="font-medium mb-1" style={{ color: '#9A9CA3', fontSize: 12 }}>WHAT THE TECHNICIAN TOLD THE CUSTOMER</div>
                <div className="text-sm p-3 rounded-lg" style={{ backgroundColor: '#F4F4F2', color: '#3A3B40' }}>"{quote.techMessage}"</div>
              </div>
            )}
          </div>
        </div>

        {/* Right */}
        <div className="rounded-xl overflow-hidden" style={{ border: '1px solid #E8E8E4', backgroundColor: '#FFFFFF' }}>
          <div className="px-6 py-5" style={{ borderBottom: '1px solid #E8E8E4' }}>
            <h2 className="font-semibold" style={{ fontSize: 18, color: '#16171A' }}>What are we charging?</h2>
          </div>
          <div className="px-6 py-5">
            <table className="w-full mb-2" style={{ borderCollapse: 'collapse' }}>
              <thead>
                <tr style={{ borderBottom: '1px solid #E8E8E4' }}>
                  <th className="text-left text-xs font-medium pb-2" style={{ color: '#9A9CA3' }}>Description</th>
                  <th className="text-xs font-medium pb-2 pl-2" style={{ color: '#9A9CA3', width: 52 }}>Qty</th>
                  <th className="text-xs font-medium pb-2 pl-2" style={{ color: '#9A9CA3', width: 100 }}>Price</th>
                  <th className="text-right text-xs font-medium pb-2" style={{ color: '#9A9CA3', width: 72 }}>Total</th>
                </tr>
              </thead>
              <tbody>
                {parsedLines.map((line, i) => (
                  <tr key={i} style={{ borderBottom: '1px solid #E8E8E4' }}>
                    <td className="py-2">
                      <input
                        value={line.desc}
                        onChange={(e) => updateLine(i, 'desc', e.target.value)}
                        className="w-full px-2 text-sm rounded cursor-text"
                        style={{ height: 32, backgroundColor: '#F4F4F2', border: '1px solid #E8E8E4', color: '#3A3B40', outline: 'none' }}
                      />
                    </td>
                    <td className="py-2 pl-2" style={{ width: 52 }}>
                      <input
                        value={line.qty}
                        onChange={(e) => updateLine(i, 'qty', e.target.value.replace(/[^0-9]/g, ''))}
                        className="w-full px-2 text-sm rounded tabular text-center cursor-text"
                        style={{ height: 32, backgroundColor: '#F4F4F2', border: '1px solid #E8E8E4', color: '#3A3B40', outline: 'none' }}
                      />
                    </td>
                    <td className="py-2 pl-2" style={{ width: 100 }}>
                      <div className="flex items-center rounded overflow-hidden" style={{ height: 32, backgroundColor: '#F4F4F2', border: `1px solid ${line.priceNum <= 0 ? '#C77A0A' : '#E8E8E4'}` }}>
                        <span className="pl-2 text-sm" style={{ color: '#9A9CA3', flexShrink: 0 }}>€</span>
                        <input
                          value={line.price}
                          onChange={(e) => updateLine(i, 'price', e.target.value.replace(/[^0-9.]/g, ''))}
                          onBlur={(e) => {
                            const n = parseFloat(e.target.value)
                            if (!isNaN(n)) updateLine(i, 'price', n.toFixed(2))
                          }}
                          className="flex-1 px-1.5 text-sm tabular cursor-text"
                          style={{ backgroundColor: 'transparent', border: 'none', color: '#16171A', outline: 'none', minWidth: 0 }}
                          placeholder="0.00"
                        />
                      </div>
                    </td>
                    <td className="py-2 text-right text-sm font-medium tabular pr-1" style={{ color: line.priceNum > 0 ? '#16171A' : '#D6D6D0', width: 72 }}>
                      {line.priceNum > 0 ? `€${(line.qtyNum * line.priceNum).toFixed(2)}` : '—'}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            <button onClick={() => setLines([...lines, { desc: '', qty: '1', price: '' }])} className="text-xs font-medium mb-4 cursor-pointer" style={{ color: '#1668D6' }}>+ Add line item</button>
            <div className="space-y-1.5 pt-3 mb-5" style={{ borderTop: '1px solid #E8E8E4' }}>
              <div className="flex justify-between text-sm"><span style={{ color: '#6B6D75' }}>Subtotal</span><span className="tabular" style={{ color: '#16171A' }}>€{subtotal.toFixed(2)}</span></div>
              <div className="flex justify-between text-sm"><span style={{ color: '#6B6D75' }}>VAT 21%</span><span className="tabular" style={{ color: '#16171A' }}>€{vat.toFixed(2)}</span></div>
              <div className="flex justify-between text-sm font-semibold pt-1" style={{ borderTop: '1px solid #E8E8E4' }}><span style={{ color: '#16171A' }}>Total</span><span className="tabular" style={{ color: '#16171A' }}>€{total.toFixed(2)}</span></div>
            </div>

            {/* Quote valid for + Can start on */}
            <div className="grid grid-cols-2 gap-3 mb-5">
              <div>
                <label className="block text-xs font-medium mb-1" style={{ color: '#6B6D75' }}>Quote valid for</label>
                <select value={validFor} onChange={(e) => setValidFor(e.target.value)} className="w-full px-3 text-sm rounded-lg cursor-pointer" style={{ height: 40, backgroundColor: '#F4F4F2', border: '1px solid #E8E8E4', color: '#16171A', outline: 'none' }}>
                  {['7 days', '14 days', '30 days', '60 days'].map((v) => <option key={v}>{v}</option>)}
                </select>
              </div>
              <div>
                <label className="block text-xs font-medium mb-1" style={{ color: '#6B6D75' }}>Can start on</label>
                <input type="text" value={startOn} onChange={(e) => setStartOn(e.target.value)} className="w-full px-3 text-sm rounded-lg cursor-text" style={{ height: 40, backgroundColor: '#F4F4F2', border: '1px solid #E8E8E4', color: '#16171A', outline: 'none' }} />
              </div>
            </div>

            {/* Message to customer */}
            <div className="mb-5">
              <label className="block text-xs font-medium mb-1" style={{ color: '#6B6D75' }}>Message to the customer</label>
              <textarea
                value={message}
                onChange={(e) => { setMessage(e.target.value); if (e.target.value.trim()) setMsgError(false) }}
                rows={5}
                className="w-full px-3 py-2.5 text-sm rounded-lg resize-y cursor-text"
                style={{
                  backgroundColor: '#F4F4F2',
                  border: `1px solid ${msgError ? '#D6493C' : '#E8E8E4'}`,
                  color: '#16171A',
                  outline: 'none',
                  minHeight: 100,
                }}
                placeholder="Write a short message for the customer explaining the work and why it's needed..."
              />
              {msgError ? (
                <div className="text-xs mt-1" style={{ color: '#D6493C' }}>Please write a short message for the customer.</div>
              ) : (
                <div className="text-xs mt-1" style={{ color: '#9A9CA3' }}>This is what the customer sees with the price.</div>
              )}
            </div>

            {anyUnpriced && (
              <div className="text-xs mb-3" style={{ color: '#C77A0A' }}>Add a price to every line before sending.</div>
            )}
            <div className="flex gap-3">
              <button className="flex-1 text-sm font-medium rounded-lg cursor-pointer" style={{ height: 40, backgroundColor: '#F4F4F2', color: '#3A3B40', border: '1px solid #E8E8E4' }}>Save for later</button>
              <button
                onClick={handleSend}
                disabled={anyUnpriced}
                className="flex-1 text-sm font-medium rounded-lg"
                style={{ height: 40, backgroundColor: anyUnpriced ? '#D0E3F9' : '#1668D6', color: '#ffffff', cursor: anyUnpriced ? 'not-allowed' : 'pointer' }}>
                Send to customer
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

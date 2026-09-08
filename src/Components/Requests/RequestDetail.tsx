import React, { useState } from 'react'

interface RequestType {
  id: number
  customer: string
  pool: string
  type: string
  urgency: string
  age: string
  status: string
}

interface DetailPanelProps {
  request: RequestType
  onBack: () => void
  onAssign: (title: string, address: string) => void
}

export default function RequestDetail({ request, onBack, onAssign }: DetailPanelProps) {
  const [called, setCalled] = useState(false)
  const [urgent, setUrgent] = useState(request.urgency === 'high' || request.urgency === 'emergency')
  const [closed, setClosed] = useState(false)

  if (closed) {
    return (
      <div className="px-10 py-8">
        <div className="flex items-center gap-3 mb-6">
          <button onClick={onBack} className="text-sm font-medium cursor-pointer" style={{ color: '#1668D6' }}>← Requests</button>
        </div>
        <div className="rounded-xl py-16 text-center" style={{ border: '1px solid #E8E8E4', backgroundColor: '#FFFFFF' }}>
          <div className="text-sm" style={{ color: '#0F9F6E' }}>Request closed.</div>
        </div>
      </div>
    )
  }

  return (
    <div className="px-10 py-8">
      <div className="flex items-center gap-3 mb-6">
        <button onClick={onBack} className="text-sm font-medium cursor-pointer" style={{ color: '#1668D6' }}>← Requests</button>
        <span style={{ color: '#D6D6D0' }}>/</span>
        <span className="text-sm" style={{ color: '#9A9CA3' }}>{request.customer}</span>
      </div>
      <div className="grid gap-6" style={{ gridTemplateColumns: '1fr 300px', alignItems: 'start' }}>
        <div className="rounded-xl overflow-hidden" style={{ border: '1px solid #E8E8E4', backgroundColor: '#FFFFFF' }}>
          <div className="px-6 py-5" style={{ borderBottom: '1px solid #E8E8E4' }}>
            <div className="font-semibold text-lg" style={{ color: '#16171A' }}>{request.type}</div>
            <div className="text-sm mt-1" style={{ color: '#9A9CA3' }}>{request.customer} · {request.pool} · {request.age} ago</div>
          </div>
          <div className="px-6 py-5">
            <div className="text-sm p-4 rounded-lg" style={{ backgroundColor: '#F4F4F2', color: '#3A3B40' }}>
              "The pump is making a grinding noise and the water isn't circulating properly. Can someone come to look at it?"
            </div>
            <div className="flex items-center gap-2 mt-4">
              {[0, 1, 2].map((i) => (
                <div key={i} className="rounded-lg flex items-center justify-center text-xs" style={{ width: 72, height: 54, backgroundColor: '#F4F4F2', border: '1px solid #E8E8E4', color: '#9A9CA3' }}>Photo {i + 1}</div>
              ))}
            </div>
          </div>
        </div>
        <div className="space-y-3">
          <button onClick={() => onAssign(request.type + ' — ' + request.customer, request.pool + ', Madrid')} className="w-full text-sm font-medium rounded-lg cursor-pointer" style={{ height: 40, backgroundColor: '#1668D6', color: '#ffffff' }}>Assign</button>
          {called ? (
            <div className="text-sm text-center" style={{ color: '#0F9F6E' }}>Call logged.</div>
          ) : (
            <button onClick={() => setCalled(true)} className="w-full text-sm font-medium rounded-lg cursor-pointer" style={{ height: 40, backgroundColor: '#F4F4F2', color: '#3A3B40' }}>Call customer</button>
          )}
          {!urgent && (
            <button onClick={() => setUrgent(true)} className="w-full text-sm font-medium rounded-lg cursor-pointer" style={{ height: 40, backgroundColor: '#FDF6EA', color: '#C77A0A', border: '1px solid #E8E8E4' }}>Mark as urgent</button>
          )}
          {urgent && <div className="text-xs text-center" style={{ color: '#C77A0A' }}>Marked as urgent</div>}
          <button onClick={() => setClosed(true)} className="w-full text-sm font-medium rounded-lg cursor-pointer" style={{ height: 40, backgroundColor: '#F4F4F2', color: '#9A9CA3' }}>Close</button>
        </div>
      </div>
    </div>
  )
}

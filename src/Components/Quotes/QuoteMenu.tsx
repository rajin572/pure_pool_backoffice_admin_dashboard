import { useState, useRef, useEffect } from 'react'

export function QuoteMenu({ onOpen, onCancel }: { onOpen: () => void; onCancel: () => void }) {
  const [open, setOpen] = useState(false)
  const ref = useRef<HTMLDivElement>(null)
  
  useEffect(() => {
    if (!open) return
    const h = (e: MouseEvent) => { if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false) }
    document.addEventListener('mousedown', h)
    return () => document.removeEventListener('mousedown', h)
  }, [open])

  const actions = [
    { label: 'Open the quote', action: onOpen, red: false },
    { label: 'See the customer', action: () => {}, red: false },
    { label: 'See the pool', action: () => {}, red: false },
    { label: 'Ask the technician', action: () => {}, red: false },
    { label: 'Cancel this quote', action: onCancel, red: true },
  ]

  return (
    <div ref={ref} className="relative" onClick={(e) => e.stopPropagation()}>
      <button onClick={() => setOpen((v) => !v)}
        className="rounded-lg flex items-center justify-center transition-colors cursor-pointer"
        style={{ width: 30, height: 30, color: '#9A9CA3', backgroundColor: open ? '#F4F4F2' : 'transparent' }}
        onMouseEnter={(e) => (e.currentTarget.style.backgroundColor = '#F4F4F2')}
        onMouseLeave={(e) => { if (!open) e.currentTarget.style.backgroundColor = 'transparent' }}>
        <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
          <circle cx="8" cy="3" r="1.2" fill="currentColor" />
          <circle cx="8" cy="8" r="1.2" fill="currentColor" />
          <circle cx="8" cy="13" r="1.2" fill="currentColor" />
        </svg>
      </button>
      {open && (
        <div className="absolute rounded-xl overflow-hidden z-20"
          style={{ right: 0, top: 34, width: 188, backgroundColor: '#FFFFFF', border: '1px solid #E8E8E4', boxShadow: '0 4px 16px rgba(0,0,0,0.1)' }}>
          {actions.map(({ label, action, red }, i) => (
            <div key={label}>
              {red && i > 0 && <div style={{ borderTop: '1px solid #E8E8E4' }} />}
              <button onClick={() => { action(); setOpen(false) }}
                className="w-full text-left px-4 py-2.5 text-sm transition-colors cursor-pointer"
                style={{ color: red ? '#D6493C' : '#3A3B40' }}
                onMouseEnter={(e) => (e.currentTarget.style.backgroundColor = red ? '#FDF5F5' : '#F4F4F2')}
                onMouseLeave={(e) => (e.currentTarget.style.backgroundColor = 'transparent')}>
                {label}
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}

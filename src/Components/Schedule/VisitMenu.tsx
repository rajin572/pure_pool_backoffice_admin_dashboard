import React, { useState, useRef, useEffect } from 'react'
import { Visit } from './ScheduleData'

export function EyeBtn({ onClick, title = 'View details' }: { onClick: () => void; title?: string }) {
  return (
    <button onClick={onClick} title={title}
      className="rounded-lg flex items-center justify-center flex-shrink-0 cursor-pointer"
      style={{ width: 30, height: 30, color: '#9A9CA3', backgroundColor: 'transparent' }}
      onMouseEnter={(e) => { e.currentTarget.style.color = '#1668D6'; e.currentTarget.style.backgroundColor = '#EEF4FD' }}
      onMouseLeave={(e) => { e.currentTarget.style.color = '#9A9CA3'; e.currentTarget.style.backgroundColor = 'transparent' }}>
      <svg width="15" height="11" viewBox="0 0 15 11" fill="none">
        <path d="M7.5 1C4 1 1.5 5.5 1.5 5.5S4 10 7.5 10 13.5 5.5 13.5 5.5 11 1 7.5 1Z" stroke="currentColor" strokeWidth="1.3" fill="none" />
        <circle cx="7.5" cy="5.5" r="1.8" stroke="currentColor" strokeWidth="1.3" />
      </svg>
    </button>
  )
}

export function VisitMenu({ visit, onView, onOpenReport, onAssign, onCancelVisit }: {
  visit: Visit; onView: () => void; onOpenReport: () => void; onAssign: (t: string, a: string) => void; onCancelVisit?: () => void
}) {
  const [open, setOpen] = useState(false)
  const ref = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!open) return
    const h = (e: MouseEvent) => { if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false) }
    document.addEventListener('mousedown', h)
    return () => document.removeEventListener('mousedown', h)
  }, [open])

  type MenuItem = { label: string; action: () => void; red?: boolean }

  let items: MenuItem[] = []
  if (visit.status === 'Scheduled') {
    items = [
      { label: 'View details', action: onView },
      { label: 'Reassign', action: onView },
      { label: 'Change the time', action: onView },
      { label: 'Call the customer', action: onView },
      { label: 'See the pool', action: onView },
      { label: 'Cancel this visit', action: () => onCancelVisit?.(), red: true },
    ]
  } else if (visit.status === 'In progress') {
    items = [
      { label: 'View details', action: onView },
      { label: 'Call the technician', action: onView },
      { label: 'Call the customer', action: onView },
      { label: 'See the pool', action: onView },
    ]
  } else if (visit.status === 'Done') {
    items = [
      { label: 'See full report', action: onOpenReport },
      { label: 'See the customer', action: onView },
      { label: 'See the pool', action: onView },
    ]
  } else if (visit.status === 'Skipped') {
    items = [
      { label: 'View details', action: onView },
      { label: 'Book another visit', action: () => onAssign(visit.customer, visit.address) },
      { label: 'Call the customer', action: onView },
      { label: 'See the pool', action: onView },
    ]
  }

  return (
    <div ref={ref} className="relative" onClick={(e) => e.stopPropagation()}>
      <button onClick={() => setOpen((v) => !v)}
        className="rounded-lg flex items-center justify-center cursor-pointer"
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
          style={{ right: 0, top: 34, width: 196, backgroundColor: '#FFFFFF', border: '1px solid #E8E8E4', boxShadow: '0 4px 16px rgba(0,0,0,0.1)' }}>
          {items.map(({ label, action, red }, i) => (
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

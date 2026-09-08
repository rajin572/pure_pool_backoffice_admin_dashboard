import { useState } from 'react'

interface Props {
  jobTitle: string
  jobAddress: string
  onClose: () => void
}

interface Tech {
  id: number; name: string; area: string; done: number; total: number
  km: number; suggested: boolean; available: boolean
}

const technicians: Tech[] = [
  { id: 1, name: 'Carlos Martínez', area: 'Madrid Norte', done: 5, total: 8,  km: 2.1,  suggested: true,  available: true  },
  { id: 2, name: 'Javier Ruiz',     area: 'Madrid Sur',   done: 4, total: 7,  km: 5.4,  suggested: false, available: true  },
  { id: 3, name: 'Elena Torres',    area: 'Madrid Oeste',  done: 3, total: 5,  km: 8.2,  suggested: false, available: true  },
  { id: 4, name: 'Sofía Ramos',     area: 'Madrid Norte',  done: 4, total: 9,  km: 12.1, suggested: false, available: true  },
  { id: 5, name: 'Miguel Santos',   area: 'Madrid Este',   done: 0, total: 6,  km: 14.8, suggested: false, available: false },
  { id: 6, name: 'David Navarro',   area: 'Madrid Centro', done: 6, total: 6,  km: 32.0, suggested: false, available: true  },
]

function initials(name: string) {
  return name.split(' ').map((n) => n[0]).join('')
}

function techWarning(tech: Tech): string | null {
  if (!tech.available) return null
  const full = tech.done >= tech.total
  const far = tech.km >= 20
  if (full && far) return `Already has ${tech.total} visits today · ${tech.km} km away`
  if (full) return `Already has ${tech.total} visits today`
  if (far) return `${tech.km} km away — this may take a while to reach`
  return null
}

export default function AssignModal({ jobTitle, jobAddress, onClose }: Props) {
  const [selected, setSelected] = useState<number | null>(null)
  const [day, setDay] = useState('Today')
  const [time, setTime] = useState('14:00')
  const [confirmed, setConfirmed] = useState(false)
  const [search, setSearch] = useState('')

  const q = search.toLowerCase()
  const filtered = technicians.filter((t) =>
    q === '' || t.name.toLowerCase().includes(q) || t.area.toLowerCase().includes(q)
  )

  const suggested = filtered.find((t) => t.suggested && t.available)
  const others = filtered.filter((t) => !t.suggested || !t.available)

  const selectedTech = technicians.find((t) => t.id === selected)
  const warning = selectedTech ? techWarning(selectedTech) : null

  if (confirmed && selectedTech) {
    return (
      <div className="fixed inset-0 flex items-center justify-center z-50" style={{ backgroundColor: 'rgba(22,23,26,0.4)' }}>
        <div className="rounded-2xl px-8 py-8 flex flex-col items-center gap-4 text-center"
          style={{ backgroundColor: '#FFFFFF', width: 400, boxShadow: '0 8px 32px rgba(0,0,0,0.12)' }}>
          <div className="rounded-full flex items-center justify-center" style={{ width: 48, height: 48, backgroundColor: '#ECFAF4' }}>
            <svg width="22" height="22" viewBox="0 0 22 22" fill="none">
              <path d="M5 11L9 15L17 7" stroke="#0F9F6E" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
            </svg>
          </div>
          <div>
            <div className="font-semibold mb-1" style={{ fontSize: 17, color: '#16171A' }}>Job assigned</div>
            <div className="text-sm" style={{ color: '#6B6D75' }}>
              Assigned to {selectedTech.name}, {day.toLowerCase()} at {time}. They've been notified.
            </div>
          </div>
          <button onClick={onClose} className="w-full rounded-lg font-medium text-sm"
            style={{ height: 40, backgroundColor: '#1668D6', color: '#ffffff' }}>
            Done
          </button>
        </div>
      </div>
    )
  }

  return (
    <div className="fixed inset-0 flex items-center justify-center z-50" style={{ backgroundColor: 'rgba(22,23,26,0.4)' }}>
      <div className="rounded-2xl overflow-hidden flex flex-col"
        style={{ backgroundColor: '#FFFFFF', width: 460, maxHeight: '90vh', boxShadow: '0 8px 32px rgba(0,0,0,0.12)' }}>
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-5 flex-shrink-0" style={{ borderBottom: '1px solid #E8E8E4' }}>
          <h2 className="font-semibold" style={{ fontSize: 17, color: '#16171A' }}>Assign this job</h2>
          <button onClick={onClose} className="rounded-lg flex items-center justify-center"
            style={{ width: 32, height: 32, backgroundColor: '#F4F4F2', color: '#6B6D75' }}
            onMouseEnter={(e) => (e.currentTarget.style.backgroundColor = '#E8E8E4')}
            onMouseLeave={(e) => (e.currentTarget.style.backgroundColor = '#F4F4F2')}>
            <svg width="12" height="12" viewBox="0 0 12 12" fill="none"><path d="M2 2l8 8M10 2L2 10" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/></svg>
          </button>
        </div>

        <div className="px-6 py-5 space-y-5 overflow-y-auto flex-1">
          {/* Job info */}
          <div>
            <div className="font-medium text-sm" style={{ color: '#16171A' }}>{jobTitle}</div>
            <div className="text-sm mt-0.5" style={{ color: '#6B6D75' }}>{jobAddress}</div>
          </div>

          {/* Search */}
          <div>
            <label className="block text-xs font-medium mb-1.5" style={{ color: '#6B6D75' }}>Who should go?</label>
            <div className="relative">
              <svg className="absolute left-3 top-1/2 -translate-y-1/2" width="14" height="14" viewBox="0 0 14 14" fill="none">
                <circle cx="6" cy="6" r="4.5" stroke="#9A9CA3" strokeWidth="1.2"/>
                <path d="M9.5 9.5L12 12" stroke="#9A9CA3" strokeWidth="1.2" strokeLinecap="round"/>
              </svg>
              <input type="text" placeholder="Search technicians..." value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="w-full pl-8 pr-3 text-sm rounded-lg"
                style={{ height: 40, backgroundColor: '#F4F4F2', border: '1px solid #E8E8E4', color: '#16171A', outline: 'none' }} />
            </div>
          </div>

          {/* Suggested */}
          {suggested && (
            <div>
              <div className="flex items-center gap-1.5 mb-2">
                <svg width="12" height="12" viewBox="0 0 12 12" fill="none">
                  <path d="M6 1L7.5 4.5H11L8.2 6.8L9.2 10L6 7.8L2.8 10L3.8 6.8L1 4.5H4.5L6 1Z" fill="#C77A0A"/>
                </svg>
                <span className="text-xs font-medium" style={{ color: '#C77A0A' }}>Suggested</span>
              </div>
              <TechCard tech={suggested} isSelected={selected === suggested.id}
                onSelect={() => setSelected(suggested.id)} featured />
            </div>
          )}

          {/* Everyone else */}
          {others.length > 0 && (
            <div>
              <div className="text-xs font-medium mb-2" style={{ color: '#9A9CA3' }}>Everyone else</div>
              <div className="space-y-1.5">
                {others.map((tech) => (
                  <TechCard key={tech.id} tech={tech}
                    isSelected={selected === tech.id}
                    onSelect={() => { if (tech.available) setSelected(tech.id) }}
                    featured={false} />
                ))}
              </div>
            </div>
          )}

          {/* Warning for selected tech */}
          {warning && (
            <div className="flex items-start gap-2 px-3 py-2.5 rounded-lg" style={{ backgroundColor: '#FDF6EA', border: '1px solid #E8E8E4' }}>
              <svg width="14" height="14" viewBox="0 0 14 14" fill="none" className="flex-shrink-0 mt-0.5">
                <path d="M7 2V8M7 10.5V11" stroke="#C77A0A" strokeWidth="1.4" strokeLinecap="round"/>
                <circle cx="7" cy="7" r="6" stroke="#C77A0A" strokeWidth="1.2"/>
              </svg>
              <span className="text-xs" style={{ color: '#C77A0A' }}>{warning}</span>
            </div>
          )}

          {/* When */}
          <div>
            <label className="block text-xs font-medium mb-1.5" style={{ color: '#6B6D75' }}>When?</label>
            <div className="flex gap-2">
              {['Today', 'Tomorrow'].map((d) => (
                <button key={d} onClick={() => setDay(d)}
                  className="flex-1 text-sm font-medium rounded-lg"
                  style={{ height: 40, border: `1px solid ${day === d ? '#1668D6' : '#E8E8E4'}`, backgroundColor: day === d ? '#EEF4FD' : '#FFFFFF', color: day === d ? '#1668D6' : '#3A3B40' }}>
                  {d}
                </button>
              ))}
              <select value={time} onChange={(e) => setTime(e.target.value)}
                className="flex-1 text-sm rounded-lg px-3"
                style={{ height: 40, border: '1px solid #E8E8E4', backgroundColor: '#FFFFFF', color: '#3A3B40', outline: 'none' }}>
                {['08:00','09:00','10:00','11:00','12:00','13:00','14:00','15:00','16:00','17:00'].map((t) => (
                  <option key={t}>{t}</option>
                ))}
              </select>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="flex items-center justify-end gap-3 px-6 py-4 flex-shrink-0" style={{ borderTop: '1px solid #E8E8E4' }}>
          <button onClick={onClose} className="text-sm font-medium px-4 rounded-lg"
            style={{ height: 40, backgroundColor: '#F4F4F2', color: '#3A3B40' }}
            onMouseEnter={(e) => (e.currentTarget.style.backgroundColor = '#E8E8E4')}
            onMouseLeave={(e) => (e.currentTarget.style.backgroundColor = '#F4F4F2')}>
            Cancel
          </button>
          <button onClick={() => { if (selected) setConfirmed(true) }}
            className="text-sm font-medium px-5 rounded-lg"
            style={{ height: 40, backgroundColor: selected ? '#1668D6' : '#D0E3F9', color: '#ffffff', cursor: selected ? 'pointer' : 'not-allowed' }}
            onMouseEnter={(e) => { if (selected) (e.currentTarget.style.backgroundColor = '#0F52AC') }}
            onMouseLeave={(e) => { if (selected) (e.currentTarget.style.backgroundColor = '#1668D6') }}>
            Assign
          </button>
        </div>
      </div>
    </div>
  )
}

function TechCard({ tech, isSelected, onSelect, featured }: {
  tech: Tech; isSelected: boolean; onSelect: () => void; featured: boolean
}) {
  const warning = techWarning(tech)
  const disabled = !tech.available

  return (
    <button onClick={onSelect} disabled={disabled}
      className="w-full text-left rounded-lg px-3 py-2.5 transition-all"
      style={{
        border: `1px solid ${isSelected ? '#1668D6' : featured ? '#D6D6D0' : '#E8E8E4'}`,
        backgroundColor: isSelected ? '#EEF4FD' : featured ? '#FBFBFA' : '#FFFFFF',
        opacity: disabled ? 0.5 : 1,
        cursor: disabled ? 'not-allowed' : 'pointer',
      }}>
      <div className="flex items-center gap-2.5">
        <div className="rounded-full flex items-center justify-center text-xs font-semibold flex-shrink-0"
          style={{ width: 30, height: 30, backgroundColor: '#EEF4FD', color: '#1668D6' }}>
          {initials(tech.name)}
        </div>
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2">
            <span className="text-sm font-medium" style={{ color: '#16171A' }}>{tech.name}</span>
            {disabled && <span className="text-xs px-1.5 py-0.5 rounded" style={{ backgroundColor: '#FDF6EA', color: '#C77A0A' }}>Not available</span>}
          </div>
          {featured && !disabled ? (
            <div className="text-xs mt-0.5" style={{ color: '#6B6D75' }}>
              Closest — {tech.km} km away · Has room today ({tech.done} of {tech.total})
            </div>
          ) : (
            <div className="text-xs mt-0.5" style={{ color: '#9A9CA3' }}>
              {tech.area} · {tech.done} of {tech.total}
            </div>
          )}
        </div>
        {isSelected && (
          <div className="flex-shrink-0 rounded-full flex items-center justify-center" style={{ width: 18, height: 18, backgroundColor: '#1668D6' }}>
            <svg width="10" height="10" viewBox="0 0 10 10" fill="none">
              <path d="M2 5L4.5 7.5L8.5 3" stroke="white" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round"/>
            </svg>
          </div>
        )}
      </div>
    </button>
  )
}

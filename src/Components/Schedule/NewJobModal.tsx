import React, { useState } from 'react'
import ReusableModal from '@/Components/ui/CustomUi/ReuseableModal'
import { NEW_JOB_POOLS, JOB_TYPES, URGENCY, NJ_TECHS } from './ScheduleData'
// TODO: wire to useCreateScheduleMutation once the endpoint exists.
// import { useCreateScheduleMutation } from '@/redux/features/schedule/scheduleApi'
// import tryCatchWrapper from '@/utils/tryCatchWrapper'

function njTechWarning(t: typeof NJ_TECHS[0]): string | null {
  if (!t.available) return null
  const full = t.done >= t.total, far = t.km >= 20
  if (full && far) return `Already has ${t.total} visits today · ${t.km} km away`
  if (full) return `Already has ${t.total} visits today`
  if (far) return `${t.km} km away`
  return null
}

function njInitials(name: string) { return name.split(' ').map((n) => n[0]).join('') }

function NjTechCard({ tech, isSelected, onSelect, featured }: {
  tech: typeof NJ_TECHS[0]; isSelected: boolean; onSelect: () => void; featured: boolean
}) {
  const disabled = !tech.available
  return (
    <button onClick={onSelect} disabled={disabled}
      className={`w-full text-left rounded-lg px-3 py-2.5 transition-all ${disabled ? 'cursor-not-allowed' : 'cursor-pointer'}`}
      style={{
        border: `1px solid ${isSelected ? '#1668D6' : featured ? '#D6D6D0' : '#E8E8E4'}`,
        backgroundColor: isSelected ? '#EEF4FD' : featured ? '#FBFBFA' : '#FFFFFF',
        opacity: disabled ? 0.5 : 1,
      }}>
      <div className="flex items-center gap-2.5">
        <div className="rounded-full flex items-center justify-center text-xs font-semibold flex-shrink-0"
          style={{ width: 30, height: 30, backgroundColor: '#EEF4FD', color: '#1668D6' }}>
          {njInitials(tech.name)}
        </div>
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2">
            <span className="text-sm font-medium" style={{ color: '#16171A' }}>{tech.name}</span>
            {disabled && <span className="text-xs px-1.5 py-0.5 rounded" style={{ backgroundColor: '#FDF6EA', color: '#C77A0A' }}>Not available</span>}
          </div>
          <div className="text-xs mt-0.5" style={{ color: '#9A9CA3' }}>
            {featured && !disabled ? `Closest — ${tech.km} km away · Has room (${tech.done} of ${tech.total})` : `${tech.area} · ${tech.done} of ${tech.total}`}
          </div>
        </div>
        {isSelected && (
          <div className="rounded-full flex items-center justify-center flex-shrink-0" style={{ width: 18, height: 18, backgroundColor: '#1668D6' }}>
            <svg width="10" height="10" viewBox="0 0 10 10" fill="none"><path d="M2 5L4.5 7.5L8.5 3" stroke="white" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" /></svg>
            <svg width="10" height="10" viewBox="0 0 10 10" fill="none"><path d="M2 5L4.5 7.5L8.5 3" stroke="white" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" /></svg>
          </div>
        )}
      </div>
    </button>
  )
}

export default function NewJobModal({ onClose, onDone }: { onClose: () => void; onDone: (title: string, address: string) => void }) {
  const [step, setStep] = useState<1 | 2 | 3 | 4>(1)

  // TODO: wire to useCreateScheduleMutation once the endpoint exists.
  // const [createSchedule] = useCreateScheduleMutation()

  const [poolSearch, setPoolSearch] = useState('')
  const [selectedPool, setSelectedPool] = useState<typeof NEW_JOB_POOLS[0] | null>(null)
  const [jobType, setJobType] = useState('')
  const [description, setDescription] = useState('')
  const [urgency, setUrgency] = useState('Normal')
  const [techId, setTechId] = useState<number | null>(null)
  const [techSearch, setTechSearch] = useState('')
  const [day, setDay] = useState('Today')
  const [time, setTime] = useState('14:00')
  const [confirmed, setConfirmed] = useState(false)

  const pq = poolSearch.toLowerCase()
  const filteredPools = poolSearch.length >= 1
    ? NEW_JOB_POOLS.filter((p) =>
      p.customer.toLowerCase().includes(pq) ||
      p.pool.toLowerCase().includes(pq) ||
      p.address.toLowerCase().includes(pq)
    )
    : []

  const tq = techSearch.toLowerCase()
  const filteredTechs = NJ_TECHS.filter((t) =>
    tq === '' || t.name.toLowerCase().includes(tq) || t.area.toLowerCase().includes(tq)
  )
  const suggestedTech = filteredTechs.find((t) => t.suggested && t.available)
  const otherTechs = filteredTechs.filter((t) => !t.suggested || !t.available)
  const selectedTech = NJ_TECHS.find((t) => t.id === techId)
  const techWarning = selectedTech ? njTechWarning(selectedTech) : null

  if (confirmed && selectedTech && selectedPool) {
    return (
      <ReusableModal title="" open={true} onOpenChange={(val) => !val && onClose()} maxWidth="sm:max-w-[400px]">
        <div className="flex flex-col items-center justify-center py-6 text-center">
          <div className="rounded-full flex items-center justify-center mb-4" style={{ width: 48, height: 48, backgroundColor: '#ECFAF4' }}>
            <svg width="22" height="22" viewBox="0 0 22 22" fill="none"><path d="M5 11L9 15L17 7" stroke="#0F9F6E" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" /></svg>
          </div>
          <div>
            <div className="font-semibold mb-1" style={{ fontSize: 17, color: '#16171A' }}>Job created</div>
            <div className="text-sm mb-6" style={{ color: '#6B6D75' }}>
              Assigned to {selectedTech.name}, {day.toLowerCase()} at {time}.
            </div>
            <button onClick={() => onDone(`${jobType || 'New job'} — ${selectedPool.customer}`, `${selectedPool.pool}, ${selectedPool.address}`)}
              className="w-full rounded-lg font-medium text-sm cursor-pointer"
              style={{ height: 40, backgroundColor: '#1668D6', color: '#ffffff' }}>
              Done
            </button>
          </div>
        </div>
      </ReusableModal>
    )
  }

  const titles = {
    1: 'New job — Who is this for?',
    2: 'New job — What is needed?',
    3: 'New job — Assign technician',
    4: 'New job'
  }

  const footer = (
    <div className="flex items-center justify-end w-full gap-3">
      {step > 1 && (
        <button onClick={() => setStep((s) => (s - 1) as 1 | 2 | 3 | 4)}
          className="text-sm font-medium px-4 rounded-lg cursor-pointer mr-auto"
          style={{ height: 40, backgroundColor: '#F4F4F2', color: '#3A3B40' }}>Back</button>
      )}
      <button onClick={onClose} className="text-sm font-medium px-4 rounded-lg cursor-pointer"
        style={{ height: 40, backgroundColor: '#F4F4F2', color: '#3A3B40' }}>Cancel</button>
      {step === 2 && (
        <button onClick={() => { if (jobType) setStep(3) }}
          className={`text-sm font-medium px-5 rounded-lg ${jobType ? 'cursor-pointer' : 'cursor-not-allowed'}`}
          style={{ height: 40, backgroundColor: jobType ? '#1668D6' : '#D0E3F9', color: '#ffffff' }}>
          Next — Assign
        </button>
      )}
      {step === 3 && (
        <button onClick={() => { if (techId) setConfirmed(true) }}
          className={`text-sm font-medium px-5 rounded-lg ${techId ? 'cursor-pointer' : 'cursor-not-allowed'}`}
          style={{ height: 40, backgroundColor: techId ? '#1668D6' : '#D0E3F9', color: '#ffffff' }}>
          Create job
        </button>
      )}
    </div>
  )

  return (
    <ReusableModal
      title={titles[step]}
      open={true}
      onOpenChange={(val) => !val && onClose()}
      maxWidth="sm:max-w-[480px]"
      footer={footer}
    >
      <div className="flex items-center gap-1.5 mb-5 -mt-3">
        {[1, 2, 3].map((s) => (
          <div key={s} className="rounded-full" style={{ width: 6, height: 6, backgroundColor: step >= s ? '#1668D6' : '#E8E8E4', opacity: step === s ? 1 : step > s ? 0.5 : 1 }} />
        ))}
      </div>

      <div className="space-y-4">
        {step === 1 && (
          <>
            <div className="relative">
              <svg className="absolute left-3 top-1/2 -translate-y-1/2" width="14" height="14" viewBox="0 0 14 14" fill="none">
                <circle cx="6" cy="6" r="4.5" stroke="#9A9CA3" strokeWidth="1.2" />
                <path d="M9.5 9.5L12 12" stroke="#9A9CA3" strokeWidth="1.2" strokeLinecap="round" />
              </svg>
              <input autoFocus type="text" placeholder="Search customers or pools…" value={poolSearch}
                onChange={(e) => setPoolSearch(e.target.value)}
                className="w-full pl-8 pr-3 text-sm rounded-lg"
                style={{ height: 42, backgroundColor: '#F4F4F2', border: '1px solid #E8E8E4', color: '#16171A', outline: 'none' }} />
            </div>
            {filteredPools.length > 0 && (
              <div className="space-y-1.5">
                {filteredPools.map((p, i) => (
                  <button key={i} onClick={() => { setSelectedPool(p); setStep(2) }}
                    className="w-full text-left rounded-lg px-4 py-3 transition-colors cursor-pointer"
                    style={{ border: '1px solid #E8E8E4', backgroundColor: '#FFFFFF' }}>
                    <div className="text-sm font-medium" style={{ color: '#16171A' }}>{p.customer} · {p.pool}</div>
                    <div className="text-xs mt-0.5" style={{ color: '#9A9CA3' }}>{p.address}</div>
                  </button>
                ))}
              </div>
            )}
            {poolSearch.length >= 1 && filteredPools.length === 0 && (
              <div className="text-sm text-center py-6" style={{ color: '#9A9CA3' }}>No pools found for "{poolSearch}"</div>
            )}
            {poolSearch.length === 0 && (
              <div className="text-sm" style={{ color: '#9A9CA3' }}>Start typing a customer or pool name.</div>
            )}
          </>
        )}

        {step === 2 && selectedPool && (
          <>
            <div className="px-4 py-3 rounded-lg" style={{ backgroundColor: '#FAFAF9', border: '1px solid #E8E8E4' }}>
              <div className="text-sm font-medium" style={{ color: '#16171A' }}>{selectedPool.customer} · {selectedPool.pool}</div>
              <div className="text-xs mt-0.5" style={{ color: '#9A9CA3' }}>{selectedPool.address}</div>
            </div>
            <div>
              <label className="block text-xs font-medium mb-2" style={{ color: '#6B6D75' }}>What kind of job is this?</label>
              <div className="space-y-1.5">
                {JOB_TYPES.map((t) => (
                  <label key={t} className="flex items-center gap-2.5 cursor-pointer">
                    <input type="radio" name="jobType" checked={jobType === t} onChange={() => setJobType(t)} className="accent-blue-600 cursor-pointer" />
                    <span className="text-sm" style={{ color: '#3A3B40' }}>{t}</span>
                  </label>
                ))}
              </div>
            </div>
            <div>
              <label className="block text-xs font-medium mb-1.5" style={{ color: '#6B6D75' }}>Description</label>
              <textarea value={description} onChange={(e) => setDescription(e.target.value)} rows={3}
                className="w-full px-3 py-2 text-sm rounded-lg resize-none"
                placeholder="Describe what needs to be done…"
                style={{ backgroundColor: '#F4F4F2', border: '1px solid #E8E8E4', color: '#16171A', outline: 'none' }} />
            </div>
            <div>
              <label className="block text-xs font-medium mb-1.5" style={{ color: '#6B6D75' }}>How urgent?</label>
              <div className="flex gap-2">
                {URGENCY.map((u) => (
                  <button key={u} onClick={() => setUrgency(u)}
                    className="flex-1 text-sm font-medium rounded-lg cursor-pointer"
                    style={{ height: 40, border: `1px solid ${urgency === u ? '#1668D6' : '#E8E8E4'}`, backgroundColor: urgency === u ? '#EEF4FD' : '#FFFFFF', color: urgency === u ? '#1668D6' : '#3A3B40' }}>
                    {u}
                  </button>
                ))}
              </div>
            </div>
          </>
        )}

        {step === 3 && selectedPool && (
          <>
            <div className="px-4 py-3 rounded-lg" style={{ backgroundColor: '#FAFAF9', border: '1px solid #E8E8E4' }}>
              <div className="text-sm font-medium" style={{ color: '#16171A' }}>{selectedPool.customer} · {selectedPool.pool}</div>
              <div className="text-xs mt-0.5" style={{ color: '#9A9CA3' }}>{selectedPool.address}</div>
            </div>
            <div>
              <label className="block text-xs font-medium mb-1.5" style={{ color: '#6B6D75' }}>Who should go?</label>
              <div className="relative mb-2">
                <svg className="absolute left-3 top-1/2 -translate-y-1/2" width="14" height="14" viewBox="0 0 14 14" fill="none">
                  <circle cx="6" cy="6" r="4.5" stroke="#9A9CA3" strokeWidth="1.2" />
                  <path d="M9.5 9.5L12 12" stroke="#9A9CA3" strokeWidth="1.2" strokeLinecap="round" />
                </svg>
                <input type="text" placeholder="Search technicians…" value={techSearch}
                  onChange={(e) => setTechSearch(e.target.value)}
                  className="w-full pl-8 pr-3 text-sm rounded-lg"
                  style={{ height: 38, backgroundColor: '#F4F4F2', border: '1px solid #E8E8E4', color: '#16171A', outline: 'none' }} />
              </div>

              {suggestedTech && (
                <div className="mb-3">
                  <div className="flex items-center gap-1.5 mb-1.5">
                    <svg width="12" height="12" viewBox="0 0 12 12" fill="none"><path d="M6 1L7.5 4.5H11L8.2 6.8L9.2 10L6 7.8L2.8 10L3.8 6.8L1 4.5H4.5L6 1Z" fill="#C77A0A" /></svg>
                    <span className="text-xs font-medium" style={{ color: '#C77A0A' }}>Suggested</span>
                  </div>
                  <NjTechCard tech={suggestedTech} isSelected={techId === suggestedTech.id} onSelect={() => setTechId(suggestedTech.id)} featured />
                </div>
              )}
              {otherTechs.length > 0 && (
                <div>
                  <div className="text-xs font-medium mb-1.5" style={{ color: '#9A9CA3' }}>Everyone else</div>
                  <div className="space-y-1.5 max-h-[160px] overflow-y-auto pr-2 custom-scrollbar">
                    {otherTechs.map((tech) => (
                      <NjTechCard key={tech.id} tech={tech} isSelected={techId === tech.id}
                        onSelect={() => { if (tech.available) setTechId(tech.id) }} featured={false} />
                    ))}
                  </div>
                </div>
              )}
              {techWarning && (
                <div className="mt-3 flex items-start gap-2 px-3 py-2.5 rounded-lg" style={{ backgroundColor: '#FDF6EA', border: '1px solid #E8E8E4' }}>
                  <svg width="14" height="14" viewBox="0 0 14 14" fill="none" className="flex-shrink-0 mt-0.5">
                    <path d="M7 2V8M7 10.5V11" stroke="#C77A0A" strokeWidth="1.4" strokeLinecap="round" />
                    <circle cx="7" cy="7" r="6" stroke="#C77A0A" strokeWidth="1.2" />
                  </svg>
                  <span className="text-xs" style={{ color: '#C77A0A' }}>{techWarning}</span>
                </div>
              )}
            </div>
            <div>
              <label className="block text-xs font-medium mb-1.5" style={{ color: '#6B6D75' }}>When?</label>
              <div className="flex gap-2">
                {['Today', 'Tomorrow'].map((d) => (
                  <button key={d} onClick={() => setDay(d)}
                    className="flex-1 text-sm font-medium rounded-lg cursor-pointer"
                    style={{ height: 40, border: `1px solid ${day === d ? '#1668D6' : '#E8E8E4'}`, backgroundColor: day === d ? '#EEF4FD' : '#FFFFFF', color: day === d ? '#1668D6' : '#3A3B40' }}>
                    {d}
                  </button>
                ))}
                <select value={time} onChange={(e) => setTime(e.target.value)}
                  className="flex-1 text-sm rounded-lg px-3 cursor-pointer"
                  style={{ height: 40, border: '1px solid #E8E8E4', backgroundColor: '#FFFFFF', color: '#3A3B40', outline: 'none' }}>
                  {['08:00', '09:00', '10:00', '11:00', '12:00', '13:00', '14:00', '15:00', '16:00', '17:00'].map((t) => (
                    <option key={t}>{t}</option>
                  ))}
                </select>
              </div>
            </div>
          </>
        )}
      </div>
    </ReusableModal>
  )
}


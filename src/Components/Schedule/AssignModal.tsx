import { useState } from 'react'
import { useForm } from 'react-hook-form'
import {
  FormDatePicker,
  FormTimePicker,
  ReuseableForm,
} from '@/Components/ui/CustomUi/ReuseForm/Form'
import ReuseSearchInput from '@/Components/ui/CustomUi/ReuseForm/ReuseSearchInput'
import { cn } from '@/lib/utils'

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
  { id: 1, name: 'Carlos Martínez', area: 'Madrid Norte', done: 5, total: 8, km: 2.1, suggested: true, available: true },
  { id: 2, name: 'Javier Ruiz', area: 'Madrid Sur', done: 4, total: 7, km: 5.4, suggested: false, available: true },
  { id: 3, name: 'Elena Torres', area: 'Madrid Oeste', done: 3, total: 5, km: 8.2, suggested: false, available: true },
  { id: 4, name: 'Sofía Ramos', area: 'Madrid Norte', done: 4, total: 9, km: 12.1, suggested: false, available: true },
  { id: 5, name: 'Miguel Santos', area: 'Madrid Este', done: 0, total: 6, km: 14.8, suggested: false, available: false },
  { id: 6, name: 'David Navarro', area: 'Madrid Centro', done: 6, total: 6, km: 32.0, suggested: false, available: true },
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

interface AssignFormValues {
  techId: number | null
  day: 'Today' | 'Tomorrow' | 'Custom'
  time: string
  selectedDate: Date
  selectedTimeDate: Date
}

export default function AssignModal({ jobTitle, jobAddress, onClose }: Props) {
  const [confirmed, setConfirmed] = useState(false)
  const [search, setSearch] = useState('')

  const form = useForm<AssignFormValues>({
    defaultValues: {
      techId: null,
      day: 'Today',
      time: '14:00',
      selectedDate: new Date(),
      selectedTimeDate: (() => {
        const d = new Date()
        d.setHours(14, 0, 0, 0)
        return d
      })(),
    },
  })

  const { control, watch, setValue } = form

  const selectedTechId = watch('techId')
  const day = watch('day')
  const time = watch('time')

  const q = search.toLowerCase()
  const filtered = technicians.filter((t) =>
    q === '' || t.name.toLowerCase().includes(q) || t.area.toLowerCase().includes(q)
  )

  const suggested = filtered.find((t) => t.suggested && t.available)
  const others = filtered.filter((t) => !t.suggested || !t.available)

  const selectedTech = technicians.find((t) => t.id === selectedTechId)
  const warning = selectedTech ? techWarning(selectedTech) : null

  // TODO: wire to useUpdateScheduleMutation once the endpoint exists.
  /*
  import { useUpdateScheduleMutation } from '@/redux/features/schedule/scheduleApi'
  import tryCatchWrapper from '@/utils/tryCatchWrapper'
  */

  const onSubmit = async () => {
    if (selectedTechId) {
      // TODO: wire to useUpdateScheduleMutation once the endpoint exists:
      /*
      await tryCatchWrapper(
        updateSchedule,
        {
          id: 'schedule-job-id',
          data: {
            status: 'Assigned',
          },
        },
        { toastLoadingMessage: 'Assigning job...', toastSuccessMessage: 'Job assigned successfully' }
      );
      */
      setConfirmed(true)
    }
  }

  if (confirmed && selectedTech) {
    return (
      <div className="fixed inset-0 flex items-center justify-center z-50" style={{ backgroundColor: 'rgba(22,23,26,0.4)' }}>
        <div className="rounded-2xl px-8 py-8 flex flex-col items-center gap-4 text-center"
          style={{ backgroundColor: '#FFFFFF', width: 400, boxShadow: '0 8px 32px rgba(0,0,0,0.12)' }}>
          <div className="rounded-full flex items-center justify-center" style={{ width: 48, height: 48, backgroundColor: '#ECFAF4' }}>
            <svg width="22" height="22" viewBox="0 0 22 22" fill="none">
              <path d="M5 11L9 15L17 7" stroke="#0F9F6E" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </div>
          <div>
            <div className="font-semibold mb-1" style={{ fontSize: 17, color: '#16171A' }}>Job assigned</div>
            <div className="text-sm" style={{ color: '#6B6D75' }}>
              Assigned to {selectedTech.name}, {day.toLowerCase()} at {time}. They've been notified.
            </div>
          </div>
          <button onClick={onClose} className="w-full rounded-lg font-medium text-sm cursor-pointer"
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
          <button onClick={onClose} className="rounded-lg flex items-center justify-center cursor-pointer"
            style={{ width: 32, height: 32, backgroundColor: '#F4F4F2', color: '#6B6D75' }}
            onMouseEnter={(e) => (e.currentTarget.style.backgroundColor = '#E8E8E4')}
            onMouseLeave={(e) => (e.currentTarget.style.backgroundColor = '#F4F4F2')}>
            <svg width="12" height="12" viewBox="0 0 12 12" fill="none"><path d="M2 2l8 8M10 2L2 10" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" /></svg>
          </button>
        </div>

        <ReuseableForm form={form} onSubmit={onSubmit} id="assign-modal-form" className="flex flex-col flex-1 overflow-hidden">
          <div className="px-6 py-5 space-y-5 overflow-y-auto flex-1">
            {/* Job info */}
            <div>
              <div className="font-medium text-sm" style={{ color: '#16171A' }}>{jobTitle}</div>
              <div className="text-sm mt-0.5" style={{ color: '#6B6D75' }}>{jobAddress}</div>
            </div>

            {/* Search */}
            <div>
              <label className="block text-xs font-medium mb-1.5" style={{ color: '#6B6D75' }}>Who should go?</label>
              <ReuseSearchInput
                placeholder="Search technicians..."
                setSearch={setSearch}
                className="w-full"
                inputClassName="w-full h-10 bg-[#F4F4F2] border-[#E8E8E4] text-[#16171A]"
              />
            </div>

            {/* Suggested */}
            {suggested && (
              <div>
                <div className="flex items-center gap-1.5 mb-2">
                  <svg width="12" height="12" viewBox="0 0 12 12" fill="none"><path d="M6 1L7.5 4.5H11L8.2 6.8L9.2 10.2L6 8.2L2.8 10.2L3.8 6.8L1 4.5H4.5L6 1Z" fill="#C77A0A" /></svg>
                  <span className="text-xs font-semibold" style={{ color: '#C77A0A' }}>Suggested</span>
                </div>
                <TechCard
                  tech={suggested}
                  isSelected={selectedTechId === suggested.id}
                  onSelect={() => setValue('techId', suggested.id)}
                  featured
                />
              </div>
            )}

            {/* Others */}
            {others.length > 0 && (
              <div>
                <div className="text-xs font-medium mb-2" style={{ color: '#6B6D75' }}>Everyone else</div>
                <div className="space-y-2">
                  {others.map((t) => (
                    <TechCard
                      key={t.id}
                      tech={t}
                      isSelected={selectedTechId === t.id}
                      onSelect={() => setValue('techId', t.id)}
                      featured={false}
                    />
                  ))}
                </div>
              </div>
            )}

            {/* Warning note */}
            {warning && (
              <div className="rounded-xl px-4 py-3 flex items-start gap-2.5"
                style={{ backgroundColor: '#FDF6EA', border: '1px solid #E8E8E4' }}>
                <svg width="14" height="14" viewBox="0 0 14 14" fill="none" className="flex-shrink-0 mt-0.5">
                  <path d="M7 2V8M7 10.5V11" stroke="#C77A0A" strokeWidth="1.4" strokeLinecap="round" />
                  <circle cx="7" cy="7" r="6" stroke="#C77A0A" strokeWidth="1.2" />
                </svg>
                <span className="text-xs" style={{ color: '#C77A0A' }}>{warning}</span>
              </div>
            )}

            {/* When section */}
            <div>
              <label className="block text-xs font-medium mb-1.5" style={{ color: '#6B6D75' }}>When?</label>
              <div className="flex gap-2 mb-2.5">
                {(['Today', 'Tomorrow'] as const).map((d) => (
                  <button key={d} type="button" onClick={() => {
                    setValue('day', d)
                    const targetDate = new Date()
                    if (d === 'Tomorrow') targetDate.setDate(targetDate.getDate() + 1)
                    setValue('selectedDate', targetDate)
                  }}
                    className="flex-1 py-2 text-sm font-medium rounded-lg transition-all cursor-pointer"
                    style={{
                      border: `1px solid ${day === d ? '#1668D6' : '#E8E8E4'}`,
                      backgroundColor: day === d ? '#EEF4FD' : '#FFFFFF',
                      color: day === d ? '#1668D6' : '#3A3B40',
                    }}>
                    {d}
                  </button>
                ))}

                <FormDatePicker
                  control={control}
                  name="selectedDate"
                  showText={false}
                  triggerClassName={cn(
                    "h-10 px-2.5 rounded-lg border-[#E8E8E4] bg-white text-sm shadow-none hover:bg-gray-50 cursor-pointer",
                    day === 'Custom' ? "border-[#1668D6] bg-[#EEF4FD] text-[#1668D6]" : "text-[#3A3B40]"
                  )}
                />

                <div className="flex-1">
                  <FormTimePicker
                    control={control}
                    name="selectedTimeDate"
                    formatString="HH:mm"
                    timeFormat="24-hour"
                    triggerClassName="w-full h-10 rounded-lg border-[#E8E8E4] bg-white text-sm text-[#3A3B40] font-normal justify-between px-3 hover:bg-gray-50 shadow-none cursor-pointer"
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Footer */}
          <div className="flex items-center justify-end gap-3 px-6 py-4 flex-shrink-0" style={{ borderTop: '1px solid #E8E8E4' }}>
            <button type="button" onClick={onClose} className="text-sm font-medium px-4 rounded-lg cursor-pointer"
              style={{ height: 40, backgroundColor: '#F4F4F2', color: '#3A3B40' }}
              onMouseEnter={(e) => (e.currentTarget.style.backgroundColor = '#E8E8E4')}
              onMouseLeave={(e) => (e.currentTarget.style.backgroundColor = '#F4F4F2')}>
              Cancel
            </button>
            <button
              type="submit"
              disabled={!selectedTechId}
              className="text-sm font-medium px-5 rounded-lg transition-colors cursor-pointer"
              style={{
                height: 40,
                backgroundColor: selectedTechId ? '#1668D6' : '#D0E3F9',
                color: '#ffffff',
                cursor: selectedTechId ? 'pointer' : 'not-allowed'
              }}
              onMouseEnter={(e) => { if (selectedTechId) (e.currentTarget.style.backgroundColor = '#0F52AC') }}
              onMouseLeave={(e) => { if (selectedTechId) (e.currentTarget.style.backgroundColor = '#1668D6') }}>
              Assign
            </button>
          </div>
        </ReuseableForm>
      </div>
    </div>
  )
}

function TechCard({ tech, isSelected, onSelect, featured }: {
  tech: Tech; isSelected: boolean; onSelect: () => void; featured: boolean
}) {
  const disabled = !tech.available

  return (
    <button type="button" onClick={onSelect} disabled={disabled}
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
              <path d="M2 5L4.5 7.5L8.5 3" stroke="white" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </div>
        )}
      </div>
    </button>
  )
}

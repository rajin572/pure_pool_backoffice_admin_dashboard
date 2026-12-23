import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { format } from 'date-fns'
import ReusableModal from '@/Components/ui/CustomUi/ReuseableModal'
import ReuseSearchInput from '@/Components/ui/CustomUi/ReuseForm/ReuseSearchInput'
import {
  FormTextarea,
  FormDatePicker,
  FormTimePicker,
  ReuseableForm,
} from '@/Components/ui/CustomUi/ReuseForm/Form'
import { cn } from '@/lib/utils'
import { IPoolListItem, ITechnicianSuggestion, TVisitCategory, TVisitUrgency } from '@/types'
import { nameOf } from './visitHelpers'
import { useGetPoolsQuery } from '@/redux/features/pools/poolsApi'
import { useGetTechnicianSuggestionsQuery, useCreateVisitMutation } from '@/redux/features/visits/visitsApi'
import tryCatchWrapper from '@/utils/tryCatchWrapper'

const JOB_CATEGORIES: { value: TVisitCategory; label: string }[] = [
  { value: 'MAINTENANCE', label: 'Maintenance' },
  { value: 'CHEMICAL_TREATMENT', label: 'Chemical treatment' },
  { value: 'EQUIPMENT_REPAIR', label: 'Equipment repair' },
  { value: 'ALGAE_TREATMENT', label: 'Algae treatment' },
  { value: 'CLEANING', label: 'Cleaning' },
  { value: 'INSPECTION', label: 'Inspection' },
  { value: 'OTHER', label: 'Other' },
]

const URGENCY: { value: TVisitUrgency; label: string }[] = [
  { value: 'NORMAL', label: 'Normal' },
  { value: 'URGENT', label: 'Urgent' },
  { value: 'EMERGENCY', label: 'Emergency' },
]

function techWarning(t: ITechnicianSuggestion): string | null {
  if (!t.available) return t.reason
  if (!t.load.hasRoom) return `Already at capacity (${t.load.assigned} of ${t.load.capacity})`
  if (t.distanceKm != null && t.distanceKm >= 20) return `${t.distanceKm} km away`
  return null
}

function initials(name: string) {
  return name.split(' ').map((n) => n[0]).join('').slice(0, 2)
}

function TechCard({ tech, isSelected, onSelect, featured }: {
  tech: ITechnicianSuggestion; isSelected: boolean; onSelect: () => void; featured: boolean
}) {
  const disabled = !tech.available
  return (
    <button type="button" onClick={onSelect} disabled={disabled}
      className={`w-full text-left rounded-lg px-3 py-2.5 transition-all ${disabled ? 'cursor-not-allowed' : 'cursor-pointer'}`}
      style={{
        border: `1px solid ${isSelected ? '#1668D6' : featured ? '#D6D6D0' : '#E8E8E4'}`,
        backgroundColor: isSelected ? '#EEF4FD' : featured ? '#FBFBFA' : '#FFFFFF',
        opacity: disabled ? 0.5 : 1,
      }}>
      <div className="flex items-center gap-2.5">
        <div className="rounded-full flex items-center justify-center text-xs font-semibold flex-shrink-0"
          style={{ width: 30, height: 30, backgroundColor: '#EEF4FD', color: '#1668D6' }}>
          {initials(tech.name)}
        </div>
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2">
            <span className="text-sm font-medium" style={{ color: '#16171A' }}>{tech.name}{tech.kind === 'INSTALLER' ? ' (Installer)' : ''}</span>
            {disabled && <span className="text-xs px-1.5 py-0.5 rounded" style={{ backgroundColor: '#FDF6EA', color: '#C77A0A' }}>Not available</span>}
          </div>
          <div className="text-xs mt-0.5" style={{ color: '#9A9CA3' }}>
            {featured && !disabled
              ? `Closest${tech.distanceKm != null ? ` — ${tech.distanceKm} km away` : ''} · Has room (${tech.load.assigned} of ${tech.load.capacity})`
              : `${tech.area || '—'} · ${tech.load.assigned} of ${tech.load.capacity}`}
          </div>
        </div>
        {isSelected && (
          <div className="rounded-full flex items-center justify-center flex-shrink-0" style={{ width: 18, height: 18, backgroundColor: '#1668D6' }}>
            <svg width="10" height="10" viewBox="0 0 10 10" fill="none"><path d="M2 5L4.5 7.5L8.5 3" stroke="white" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" /></svg>
          </div>
        )}
      </div>
    </button>
  )
}

interface NewJobFormValues {
  category: TVisitCategory | ''
  notes: string
  urgency: TVisitUrgency
  day: 'Today' | 'Tomorrow' | 'Custom'
  selectedDate: Date
  selectedTimeDate: Date
}

export default function NewJobModal({ onClose, onDone }: { onClose: () => void; onDone: () => void }) {
  const [step, setStep] = useState<1 | 2 | 3>(1)

  const [poolSearch, setPoolSearch] = useState('')
  const [selectedPool, setSelectedPool] = useState<IPoolListItem | null>(null)
  const [techSearch, setTechSearch] = useState('')
  const [technicianId, setTechnicianId] = useState<string | null>(null)
  const [confirmed, setConfirmed] = useState(false)

  const { data: poolsData, isFetching: isPoolsFetching } = useGetPoolsQuery(
    { search: poolSearch, limit: 10 },
    { skip: poolSearch.length < 1 }
  )
  const filteredPools = poolsData?.data ?? []
  const [createVisit, { isLoading }] = useCreateVisitMutation()

  const form = useForm<NewJobFormValues>({
    defaultValues: {
      category: '',
      notes: '',
      urgency: 'NORMAL',
      day: 'Today',
      selectedDate: new Date(),
      selectedTimeDate: (() => {
        const d = new Date()
        d.setHours(9, 0, 0, 0)
        return d
      })(),
    },
  })

  const { control, watch, setValue } = form

  const category = watch('category')
  const urgency = watch('urgency')
  const day = watch('day')
  const selectedDate = watch('selectedDate')
  const selectedTimeDate = watch('selectedTimeDate')

  const scheduledAt = (() => {
    const d = new Date(selectedDate)
    d.setHours(selectedTimeDate.getHours(), selectedTimeDate.getMinutes(), 0, 0)
    return d
  })()

  const { data: suggestionsData, isFetching: isSuggestionsFetching } = useGetTechnicianSuggestionsQuery(
    selectedPool ? { poolId: selectedPool._id, scheduledAt: scheduledAt.toISOString(), durationMinutes: 60 } : { poolId: '', scheduledAt: '' },
    { skip: !selectedPool || step !== 3 }
  )

  const tq = techSearch.toLowerCase()
  const allTechs = suggestionsData?.data ?? []
  const filteredTechs = allTechs.filter((t) => tq === '' || t.name.toLowerCase().includes(tq) || (t.area || '').toLowerCase().includes(tq))
  const suggestedTech = filteredTechs.find((t) => t.suggested)
  const otherTechs = filteredTechs.filter((t) => !t.suggested)
  const selectedTech = allTechs.find((t) => t.technicianId === technicianId)
  const warning = selectedTech ? techWarning(selectedTech) : null

  const onSubmit = async () => {
    if (!selectedPool || !category) return
    const res = await tryCatchWrapper(
      createVisit,
      {
        body: {
          poolId: selectedPool._id,
          category,
          scheduledAt: scheduledAt.toISOString(),
          urgency,
          notes: form.getValues('notes') || undefined,
          technicianId: technicianId || undefined,
        },
      },
      { toastLoadingMessage: 'Creating job...', toastSuccessMessage: 'Job created' }
    )
    if (res?.success) setConfirmed(true)
  }

  if (confirmed) {
    return (
      <ReusableModal title="" open onOpenChange={(v) => !v && onClose()} maxWidth="sm:max-w-[400px]">
        <div className="flex flex-col items-center justify-center py-6 text-center">
          <div className="rounded-full flex items-center justify-center mb-4" style={{ width: 48, height: 48, backgroundColor: '#ECFAF4' }}>
            <svg width="22" height="22" viewBox="0 0 22 22" fill="none"><path d="M5 11L9 15L17 7" stroke="#0F9F6E" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" /></svg>
          </div>
          <div>
            <div className="font-semibold mb-1" style={{ fontSize: 17, color: '#16171A' }}>Job created</div>
            <div className="text-sm mb-6" style={{ color: '#6B6D75' }}>
              {selectedTech ? `Assigned to ${selectedTech.name}, ` : 'Left unassigned, '}
              {day === 'Custom' ? format(selectedDate, 'MMM d') : day.toLowerCase()} at {format(scheduledAt, 'HH:mm')}.
            </div>
            <button onClick={onDone} className="w-full rounded-lg font-medium text-sm cursor-pointer" style={{ height: 40, backgroundColor: '#1668D6', color: '#ffffff' }}>
              Done
            </button>
          </div>
        </div>
      </ReusableModal>
    )
  }

  const titles = ['Which pool is this for?', 'Job details', 'Assign technician & time']

  const footer = (
    <div className="flex items-center justify-between w-full">
      {step > 1 ? (
        <button type="button" onClick={() => setStep((s) => (s === 3 ? 2 : 1))}
          className="text-sm font-medium px-4 rounded-lg cursor-pointer" style={{ height: 40, backgroundColor: '#F4F4F2', color: '#3A3B40' }}>
          ← Back
        </button>
      ) : (
        <button type="button" onClick={onClose} className="text-sm font-medium px-4 rounded-lg cursor-pointer" style={{ height: 40, backgroundColor: '#F4F4F2', color: '#3A3B40' }}>
          Cancel
        </button>
      )}

      {step === 2 && (
        <button type="button" onClick={() => setStep(3)} disabled={!category}
          className="text-sm font-medium px-5 rounded-lg cursor-pointer transition-colors"
          style={{ height: 40, backgroundColor: category ? '#1668D6' : '#D0E3F9', color: '#ffffff' }}>
          Next: Assign →
        </button>
      )}

      {step === 3 && (
        <button type="submit" form="new-job-modal-form" disabled={isLoading}
          className="text-sm font-medium px-5 rounded-lg transition-colors cursor-pointer"
          style={{ height: 40, backgroundColor: '#1668D6', color: '#ffffff' }}>
          {isLoading ? 'Creating...' : 'Create job'}
        </button>
      )}
    </div>
  )

  return (
    <ReusableModal title={titles[step - 1]} open onOpenChange={(v) => !v && onClose()} maxWidth="sm:max-w-[440px]" footer={footer}>
      <ReuseableForm form={form} onSubmit={onSubmit} id="new-job-modal-form" className="space-y-4">
        {step === 1 && (
          <>
            <ReuseSearchInput
              placeholder="Search customers or pools…"
              setSearch={setPoolSearch}
              className="w-full"
              inputClassName="h-[42px] bg-[#F4F4F2] border-[#E8E8E4] text-[#16171A]"
            />
            {isPoolsFetching && <div className="text-sm text-center py-6" style={{ color: '#9A9CA3' }}>Searching…</div>}
            {!isPoolsFetching && filteredPools.length > 0 && (
              <div className="space-y-1.5">
                {filteredPools.map((p) => (
                  <button key={p._id} type="button" onClick={() => { setSelectedPool(p); setStep(2) }}
                    className="w-full text-left rounded-lg px-4 py-3 transition-colors cursor-pointer"
                    style={{ border: '1px solid #E8E8E4', backgroundColor: '#FFFFFF' }}>
                    <div className="text-sm font-medium" style={{ color: '#16171A' }}>{nameOf(p.customerId)} · {p.name}</div>
                    <div className="text-xs mt-0.5" style={{ color: '#9A9CA3' }}>
                      {typeof p.propertyId === 'object' && p.propertyId ? [p.propertyId.address, p.propertyId.city].filter(Boolean).join(', ') : '—'}
                    </div>
                  </button>
                ))}
              </div>
            )}
            {!isPoolsFetching && poolSearch.length >= 1 && filteredPools.length === 0 && (
              <div className="text-sm text-center py-6" style={{ color: '#9A9CA3' }}>No pools found for &quot;{poolSearch}&quot;</div>
            )}
            {poolSearch.length === 0 && (
              <div className="text-sm" style={{ color: '#9A9CA3' }}>Start typing a customer or pool name.</div>
            )}
          </>
        )}

        {step === 2 && selectedPool && (
          <>
            <div className="px-4 py-3 rounded-lg" style={{ backgroundColor: '#FAFAF9', border: '1px solid #E8E8E4' }}>
              <div className="text-sm font-medium" style={{ color: '#16171A' }}>{nameOf(selectedPool.customerId)} · {selectedPool.name}</div>
            </div>
            <div>
              <label className="block text-xs font-medium mb-2" style={{ color: '#6B6D75' }}>What kind of job is this?</label>
              <div className="space-y-1.5">
                {JOB_CATEGORIES.map((c) => (
                  <label key={c.value} className="flex items-center gap-2.5 cursor-pointer">
                    <input type="radio" name="category" checked={category === c.value} onChange={() => setValue('category', c.value)} className="accent-blue-600 cursor-pointer" />
                    <span className="text-sm" style={{ color: '#3A3B40' }}>{c.label}</span>
                  </label>
                ))}
              </div>
            </div>
            <div>
              <FormTextarea
                control={control}
                name="notes"
                label={<span className="text-xs font-medium text-[#6B6D75]">Description</span>}
                rows={3}
                inputClassName="w-full px-3 py-2 text-sm rounded-lg resize-none bg-[#F4F4F2] border-[#E8E8E4] text-[#16171A] focus-visible:ring-0 focus-visible:border-[#1668D6] shadow-none"
                placeholder="Describe what needs to be done…"
              />
            </div>
            <div>
              <label className="block text-xs font-medium mb-1.5" style={{ color: '#6B6D75' }}>How urgent?</label>
              <div className="flex gap-2">
                {URGENCY.map((u) => (
                  <button key={u.value} type="button" onClick={() => setValue('urgency', u.value)}
                    className="flex-1 text-sm font-medium rounded-lg cursor-pointer"
                    style={{ height: 40, border: `1px solid ${urgency === u.value ? '#1668D6' : '#E8E8E4'}`, backgroundColor: urgency === u.value ? '#EEF4FD' : '#FFFFFF', color: urgency === u.value ? '#1668D6' : '#3A3B40' }}>
                    {u.label}
                  </button>
                ))}
              </div>
            </div>
          </>
        )}

        {step === 3 && selectedPool && (
          <>
            <div className="px-4 py-3 rounded-lg" style={{ backgroundColor: '#FAFAF9', border: '1px solid #E8E8E4' }}>
              <div className="text-sm font-medium" style={{ color: '#16171A' }}>{nameOf(selectedPool.customerId)} · {selectedPool.name}</div>
            </div>

            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label className="block text-xs font-medium" style={{ color: '#6B6D75' }}>When?</label>
                {day === 'Custom' && <span className="text-xs font-medium text-[#1668D6]">{format(selectedDate, 'MMM d, yyyy')}</span>}
              </div>
              <div className="flex gap-2 items-center">
                {(['Today', 'Tomorrow'] as const).map((d) => (
                  <button key={d} type="button" onClick={() => {
                    setValue('day', d)
                    const newD = new Date()
                    if (d === 'Tomorrow') newD.setDate(newD.getDate() + 1)
                    setValue('selectedDate', newD)
                  }}
                    className="flex-1 text-sm font-medium rounded-lg cursor-pointer transition-colors"
                    style={{ height: 40, border: `1px solid ${day === d ? '#1668D6' : '#E8E8E4'}`, backgroundColor: day === d ? '#EEF4FD' : '#FFFFFF', color: day === d ? '#1668D6' : '#3A3B40' }}>
                    {d}
                  </button>
                ))}
                <FormDatePicker control={control} name="selectedDate" showText={false}
                  triggerClassName={cn('h-10 px-2.5 rounded-lg border-[#E8E8E4] bg-white text-sm shadow-none hover:bg-gray-50 cursor-pointer', day === 'Custom' ? 'border-[#1668D6] bg-[#EEF4FD] text-[#1668D6]' : 'text-[#3A3B40]')} />
                <div className="flex-1">
                  <FormTimePicker control={control} name="selectedTimeDate" formatString="HH:mm" timeFormat="24-hour"
                    triggerClassName="w-full h-10 rounded-lg border-[#E8E8E4] bg-white text-sm text-[#3A3B40] font-normal justify-between px-3 hover:bg-gray-50 shadow-none cursor-pointer" />
                </div>
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium mb-1.5" style={{ color: '#6B6D75' }}>Who should go? (optional)</label>
              <div className="mb-2">
                <ReuseSearchInput placeholder="Search technicians…" setSearch={setTechSearch} className="w-full" inputClassName="h-[38px] bg-[#F4F4F2] border-[#E8E8E4] text-[#16171A]" />
              </div>

              {isSuggestionsFetching ? (
                <div className="text-sm text-center py-4" style={{ color: '#9A9CA3' }}>Loading technicians…</div>
              ) : (
                <>
                  {suggestedTech && (
                    <div className="mb-3">
                      <div className="flex items-center gap-1.5 mb-1.5">
                        <svg width="12" height="12" viewBox="0 0 12 12" fill="none"><path d="M6 1L7.5 4.5H11L8.2 6.8L9.2 10L6 7.8L2.8 10L3.8 6.8L1 4.5H4.5L6 1Z" fill="#C77A0A" /></svg>
                        <span className="text-xs font-medium" style={{ color: '#C77A0A' }}>Suggested</span>
                      </div>
                      <TechCard tech={suggestedTech} isSelected={technicianId === suggestedTech.technicianId} onSelect={() => setTechnicianId(suggestedTech.technicianId)} featured />
                    </div>
                  )}
                  {otherTechs.length > 0 && (
                    <div>
                      <div className="text-xs font-medium mb-1.5" style={{ color: '#9A9CA3' }}>Everyone else</div>
                      <div className="space-y-1.5 max-h-[160px] overflow-y-auto pr-2 custom-scrollbar">
                        {otherTechs.map((tech) => (
                          <TechCard key={tech.technicianId} tech={tech} isSelected={technicianId === tech.technicianId} onSelect={() => setTechnicianId(tech.technicianId)} featured={false} />
                        ))}
                      </div>
                    </div>
                  )}
                </>
              )}
              {warning && (
                <div className="mt-3 flex items-start gap-2 px-3 py-2.5 rounded-lg" style={{ backgroundColor: '#FDF6EA', border: '1px solid #E8E8E4' }}>
                  <svg width="14" height="14" viewBox="0 0 14 14" fill="none" className="flex-shrink-0 mt-0.5">
                    <path d="M7 2V8M7 10.5V11" stroke="#C77A0A" strokeWidth="1.4" strokeLinecap="round" />
                    <circle cx="7" cy="7" r="6" stroke="#C77A0A" strokeWidth="1.2" />
                  </svg>
                  <span className="text-xs" style={{ color: '#C77A0A' }}>{warning}</span>
                </div>
              )}
            </div>
          </>
        )}
      </ReuseableForm>
    </ReusableModal>
  )
}

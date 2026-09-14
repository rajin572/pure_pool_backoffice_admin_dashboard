import { useState } from 'react'
import { useForm } from 'react-hook-form'
import StatusBadge from '@/Components/Shared/StatusBadge'
import { Checkbox } from '@/Components/ui/checkbox'
import { FormTextarea, ReuseableForm } from '@/Components/ui/CustomUi/ReuseForm/Form'
import { Visit } from './ScheduleData'

interface SendBackFormValues {
  reasons: string[]
  message: string
}

export default function InlineReportView({ visit, techName, onBack }: { visit: Visit; techName: string; onBack: () => void }) {
  const [sendBackOpen, setSendBackOpen] = useState(false)
  const [approved, setApproved] = useState(visit.checked)
  const [sentBack, setSentBack] = useState(false)

  const form = useForm<SendBackFormValues>({
    defaultValues: {
      reasons: [],
      message: '',
    },
  })

  const { control, watch, setValue, reset } = form
  const selectedReasons = watch('reasons')

  const toggleReason = (r: string) => {
    const current = selectedReasons || []
    setValue('reasons', current.includes(r) ? current.filter((x) => x !== r) : [...current, r])
  }

  const handleSendBack = (values: SendBackFormValues) => {
    if (values.reasons.length > 0) {
      setSendBackOpen(false)
      setSentBack(true)
      reset({ reasons: [], message: '' })
    }
  }

  const readings = visit.readings || []
  const anyBad = readings.some((r) => {
    const v = parseFloat(r.value); return v < r.goodFrom || v > r.goodTo
  })

  return (
    <div className="px-10 py-8">
      {/* Breadcrumb */}
      <div className="flex items-center gap-3 mb-6">
        <button onClick={onBack} className="text-sm font-medium cursor-pointer" style={{ color: '#1668D6' }}>← Schedule</button>
        <span style={{ color: '#D6D6D0' }}>/</span>
        <span className="text-sm" style={{ color: '#9A9CA3' }}>{visit.customer}, Today</span>
      </div>

      {/* Flag strip */}
      {anyBad && !approved && (
        <div className="rounded-xl px-5 py-4 mb-5" style={{ backgroundColor: '#FDF6EA', border: '1px solid #E8E8E4' }}>
          <div className="flex items-center gap-2 mb-2">
            <svg width="14" height="14" viewBox="0 0 14 14" fill="none"><path d="M7 2V8M7 10.5V11" stroke="#C77A0A" strokeWidth="1.4" strokeLinecap="round" /><circle cx="7" cy="7" r="6" stroke="#C77A0A" strokeWidth="1.2" /></svg>
            <span className="text-sm font-semibold" style={{ color: '#C77A0A' }}>Things to look at</span>
          </div>
          <ul className="space-y-1 ml-5">
            {readings.filter((r) => { const v = parseFloat(r.value); return v < r.goodFrom || v > r.goodTo }).map((r) => {
              const v = parseFloat(r.value)
              const dir = v < r.goodFrom ? 'low' : 'high'
              return <li key={r.label} className="text-sm" style={{ color: '#C77A0A' }}>{r.label} is {dir} — {r.value}{r.unit ? ' ' + r.unit : ''}, should be {r.goodFrom}–{r.goodTo}</li>
            })}
            {(visit.photoCount || 0) < 3 && <li className="text-sm" style={{ color: '#C77A0A' }}>Only {visit.photoCount} photo{(visit.photoCount || 0) !== 1 ? 's' : ''} — usually 4 or more</li>}
          </ul>
        </div>
      )}

      {/* Approved banner */}
      {approved && (
        <div className="flex items-center gap-3 mb-5 px-4 py-3 rounded-xl" style={{ backgroundColor: '#ECFAF4', border: '1px solid #B6EDD8' }}>
          <svg width="16" height="16" viewBox="0 0 16 16" fill="none"><path d="M3 8L7 12L13 5" stroke="#0F9F6E" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" /></svg>
          <span className="text-sm font-medium" style={{ color: '#0F9F6E' }}>Approved — {visit.customer} can now see this visit.</span>
        </div>
      )}
      {sentBack && (
        <div className="flex items-center gap-3 mb-5 px-4 py-3 rounded-xl" style={{ backgroundColor: '#FDF6EA', border: '1px solid #E8E8E4' }}>
          <svg width="14" height="14" viewBox="0 0 14 14" fill="none"><path d="M7 2V8M7 10.5V11" stroke="#C77A0A" strokeWidth="1.4" strokeLinecap="round" /><circle cx="7" cy="7" r="6" stroke="#C77A0A" strokeWidth="1.2" /></svg>
          <span className="text-sm" style={{ color: '#C77A0A' }}>Sent back to {techName} with your notes.</span>
        </div>
      )}

      <div className="grid gap-6" style={{ gridTemplateColumns: '1fr 320px', alignItems: 'start' }}>
        <div className="space-y-5">
          {/* Header card */}
          <div className="rounded-xl overflow-hidden" style={{ border: '1px solid #E8E8E4', backgroundColor: '#FFFFFF' }}>
            <div className="px-6 py-5 flex items-start justify-between" style={{ borderBottom: '1px solid #E8E8E4' }}>
              <div>
                <div className="font-semibold" style={{ fontSize: 18, color: '#16171A' }}>{visit.customer} · {visit.pool}</div>
                <div className="text-sm mt-0.5" style={{ color: '#6B6D75' }}>{techName} · Today</div>
              </div>
              {approved ? <StatusBadge label="Approved" status="green" /> : <StatusBadge label="To check" status="amber" />}
            </div>
            <div className="px-6 py-4 grid grid-cols-4 gap-4" style={{ backgroundColor: '#FBFBFA' }}>
              {[
                { label: 'Arrived', value: visit.arrivedAt || '—' },
                { label: 'Left', value: visit.leftAt || '—' },
                { label: 'Photos', value: `${visit.photoCount ?? 0} taken` },
                {
                  label: 'Time there', value: visit.arrivedAt && visit.leftAt ? (() => {
                    const [ah, am] = visit.arrivedAt.split(':').map(Number)
                    const [lh, lm] = visit.leftAt.split(':').map(Number)
                    const mins = (lh * 60 + lm) - (ah * 60 + am)
                    return mins >= 60 ? `${Math.floor(mins / 60)}h ${mins % 60}m` : `${mins}m`
                  })() : '—'
                },
              ].map(({ label, value }) => (
                <div key={label}>
                  <div className="text-xs mb-0.5" style={{ color: '#9A9CA3' }}>{label}</div>
                  <div className="text-sm font-semibold" style={{ color: '#16171A' }}>{value}</div>
                </div>
              ))}
            </div>
          </div>

          {/* Photos */}
          <div className="rounded-xl overflow-hidden" style={{ border: '1px solid #E8E8E4', backgroundColor: '#FFFFFF' }}>
            <div className="px-6 py-4" style={{ borderBottom: '1px solid #E8E8E4' }}>
              <div className="text-sm font-semibold" style={{ color: '#16171A' }}>Photos</div>
            </div>
            <div className="px-6 py-5">
              <div className="grid grid-cols-2 gap-3 mb-3">
                {['Before', 'After'].map((label) => (
                  <div key={label} className="rounded-xl flex flex-col items-center justify-center"
                    style={{ height: 140, backgroundColor: '#F4F4F2', border: '1px solid #E8E8E4' }}>
                    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" style={{ color: '#D6D6D0' }}>
                      <rect x="3" y="6" width="18" height="14" rx="2" stroke="currentColor" strokeWidth="1.3" />
                      <circle cx="12" cy="13" r="3.5" stroke="currentColor" strokeWidth="1.3" />
                      <path d="M9 6L10.5 4h3L15 6" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" />
                    </svg>
                    <span className="text-xs mt-2" style={{ color: '#9A9CA3' }}>{label}</span>
                  </div>
                ))}
              </div>
              {(visit.photoCount || 0) < 3 && (
                <div className="text-sm px-3 py-2.5 rounded-lg" style={{ backgroundColor: '#FDF6EA', color: '#C77A0A' }}>
                  Only {visit.photoCount} photo{(visit.photoCount || 0) !== 1 ? 's' : ''} taken. Usually there are 4 or more.
                </div>
              )}
            </div>
          </div>

          {/* Water readings */}
          {readings.length > 0 && (
            <div className="rounded-xl overflow-hidden" style={{ border: '1px solid #E8E8E4', backgroundColor: '#FFFFFF' }}>
              <div className="px-6 py-4" style={{ borderBottom: '1px solid #E8E8E4' }}>
                <div className="text-sm font-semibold" style={{ color: '#16171A' }}>Water readings</div>
              </div>
              <table className="w-full" style={{ borderCollapse: 'collapse' }}>
                <thead>
                  <tr style={{ borderBottom: '1px solid #E8E8E4' }}>
                    {['', 'Today', 'Should be', 'Status'].map((h) => (
                      <th key={h} className="text-left px-5 text-xs font-medium uppercase tracking-wide" style={{ color: '#9A9CA3', height: 40 }}>{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {readings.map((r, i) => {
                    const v = parseFloat(r.value)
                    const ok = v >= r.goodFrom && v <= r.goodTo
                    return (
                      <tr key={r.label} style={{ borderBottom: i < readings.length - 1 ? '1px solid #E8E8E4' : 'none', height: 48, backgroundColor: i % 2 === 0 ? '#FFFFFF' : '#FAFAF9' }}>
                        <td className="px-5 text-sm" style={{ color: '#6B6D75' }}>{r.label}</td>
                        <td className="px-5 text-sm font-medium tabular" style={{ color: ok ? '#16171A' : '#C77A0A' }}>{r.value}{r.unit ? ' ' + r.unit : ''}</td>
                        <td className="px-5 text-sm tabular" style={{ color: '#9A9CA3' }}>{r.goodFrom}–{r.goodTo}{r.unit ? ' ' + r.unit : ''}</td>
                        <td className="px-5">{ok
                          ? <StatusBadge label="OK" status="green" />
                          : <StatusBadge label={parseFloat(r.value) < r.goodFrom ? 'Low' : 'High'} status="amber" />
                        }</td>
                      </tr>
                    )
                  })}
                </tbody>
              </table>
            </div>
          )}

          {/* Notes */}
          <div className="rounded-xl overflow-hidden" style={{ border: '1px solid #E8E8E4', backgroundColor: '#FFFFFF' }}>
            <div className="px-6 py-4" style={{ borderBottom: '1px solid #E8E8E4' }}>
              <div className="text-sm font-semibold" style={{ color: '#16171A' }}>Notes</div>
            </div>
            <div className="px-6 py-5 space-y-4">
              <div>
                <div className="text-xs font-semibold uppercase tracking-wide mb-2" style={{ color: '#9A9CA3', letterSpacing: '0.07em' }}>What the customer sees</div>
                <div className="text-sm p-4 rounded-xl" style={{ backgroundColor: '#FAFAF9', border: '1px solid #E8E8E4', color: '#3A3B40' }}>
                  "Water was clear on arrival. Completed full weekly maintenance including chemical top-up and filter check. All in good order."
                </div>
              </div>
              <div>
                <div className="flex items-center gap-2 mb-2">
                  <div className="text-xs font-semibold uppercase tracking-wide" style={{ color: '#9A9CA3', letterSpacing: '0.07em' }}>Note to the office</div>
                  <svg width="12" height="12" viewBox="0 0 12 12" fill="none" style={{ color: '#9A9CA3' }}><rect x="2" y="5" width="8" height="6" rx="1" stroke="currentColor" strokeWidth="1.2" /><path d="M4 5V3.5a2 2 0 1 1 4 0V5" stroke="currentColor" strokeWidth="1.2" /></svg>
                </div>
                <div className="text-sm p-4 rounded-xl" style={{ backgroundColor: '#F4F4F2', border: '1px solid #E8E8E4', color: '#3A3B40' }}>
                  "All fine. Pump making a slight noise — worth monitoring next visit."
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Right sidebar */}
        <div className="space-y-4">
          <div className="rounded-xl overflow-hidden" style={{ border: '1px solid #E8E8E4', backgroundColor: '#FFFFFF' }}>
            <div className="px-5 py-4" style={{ borderBottom: '1px solid #E8E8E4' }}>
              <div className="text-sm font-semibold" style={{ color: '#16171A' }}>Work done</div>
            </div>
            <div className="px-5 py-4 space-y-2">
              {['Skimmed the surface', 'Brushed the walls', 'Vacuumed the floor', 'Emptied the baskets', 'Checked the filter', 'Chemical top-up'].map((item) => (
                <div key={item} className="flex items-center gap-2.5">
                  <svg width="14" height="14" viewBox="0 0 14 14" fill="none"><circle cx="7" cy="7" r="7" fill="#ECFAF4" /><path d="M4 7L6 9L10 5" stroke="#0F9F6E" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" /></svg>
                  <span className="text-sm" style={{ color: '#3A3B40' }}>{item}</span>
                </div>
              ))}
            </div>
          </div>
          <div className="rounded-xl overflow-hidden" style={{ border: '1px solid #E8E8E4', backgroundColor: '#FFFFFF' }}>
            <div className="px-5 py-4" style={{ borderBottom: '1px solid #E8E8E4' }}>
              <div className="text-sm font-semibold" style={{ color: '#16171A' }}>Chemicals added</div>
            </div>
            <div className="px-5 py-4">
              <div className="flex justify-between text-sm">
                <span style={{ color: '#3A3B40' }}>Chlorine</span>
                <span className="tabular" style={{ color: '#16171A' }}>1.5 kg</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Footer actions — only if not approved and not sent back */}
      {!approved && !sentBack && (
        <div className="flex items-center gap-3 mt-6 pt-5" style={{ borderTop: '1px solid #E8E8E4' }}>
          <button onClick={() => setApproved(true)}
            className="text-sm font-medium px-6 rounded-xl cursor-pointer"
            style={{ height: 44, backgroundColor: '#1668D6', color: '#ffffff' }}>
            Approve
          </button>
          <button onClick={() => setSendBackOpen(true)}
            className="text-sm font-medium px-5 rounded-xl cursor-pointer"
            style={{ height: 44, backgroundColor: '#F4F4F2', color: '#3A3B40', border: '1px solid #E8E8E4' }}>
            Send back
          </button>
        </div>
      )}

      {/* Send back modal */}
      {sendBackOpen && (
        <div className="fixed inset-0 flex items-center justify-center z-50" style={{ backgroundColor: 'rgba(22,23,26,0.4)' }}>
          <div className="rounded-2xl overflow-hidden" style={{ backgroundColor: '#FFFFFF', width: 440, boxShadow: '0 8px 32px rgba(0,0,0,0.12)' }}>
            <div className="flex items-center justify-between px-6 py-5" style={{ borderBottom: '1px solid #E8E8E4' }}>
              <h2 className="font-semibold" style={{ fontSize: 16, color: '#16171A' }}>Send back to {techName}</h2>
              <button onClick={() => setSendBackOpen(false)} className="rounded-lg flex items-center justify-center cursor-pointer" style={{ width: 30, height: 30, backgroundColor: '#F4F4F2', color: '#6B6D75' }}>
                <svg width="12" height="12" viewBox="0 0 12 12" fill="none"><path d="M2 2l8 8M10 2L2 10" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" /></svg>
              </button>
            </div>
            <ReuseableForm form={form} onSubmit={handleSendBack} id="send-back-form">
              <div className="px-6 py-5 space-y-4">
                <div>
                  <div className="text-sm font-medium mb-3" style={{ color: '#3A3B40' }}>What needs sorting?</div>
                  <div className="space-y-2.5">
                    {['Not enough photos', 'Readings look wrong', 'Work not finished', 'Something else'].map((r) => (
                      <label key={r} className="flex items-center gap-3 cursor-pointer">
                        <Checkbox
                          checked={selectedReasons.includes(r)}
                          onCheckedChange={() => toggleReason(r)}
                          className="data-[state=checked]:bg-[#1668D6] data-[state=checked]:border-[#1668D6] border-[#E8E8E4] rounded"
                        />
                        <span className="text-sm" style={{ color: '#3A3B40' }}>{r}</span>
                      </label>
                    ))}
                  </div>
                </div>
                <div>
                  <FormTextarea
                    control={control}
                    name="message"
                    label={<span className="text-sm font-medium text-[#3A3B40]">Message to {techName}</span>}
                    rows={3}
                    inputClassName="w-full px-3 py-2.5 text-sm rounded-xl resize-none bg-[#F4F4F2] border-[#E8E8E4] text-[#16171A] focus-visible:ring-0 focus-visible:border-[#1668D6] shadow-none"
                    placeholder="Explain what needs fixing..."
                  />
                </div>
              </div>
              <div className="flex items-center justify-end gap-3 px-6 py-4" style={{ borderTop: '1px solid #E8E8E4' }}>
                <button type="button" onClick={() => setSendBackOpen(false)} className="text-sm font-medium px-4 rounded-xl cursor-pointer" style={{ height: 40, backgroundColor: '#F4F4F2', color: '#3A3B40' }}>Cancel</button>
                <button
                  type="submit"
                  disabled={selectedReasons.length === 0}
                  className="text-sm font-medium px-4 rounded-xl cursor-pointer"
                  style={{ height: 40, backgroundColor: selectedReasons.length > 0 ? '#D6493C' : '#F4F4F2', color: selectedReasons.length > 0 ? '#ffffff' : '#9A9CA3' }}>
                  Send back
                </button>
              </div>
            </ReuseableForm>
          </div>
        </div>
      )}
    </div>
  )
}

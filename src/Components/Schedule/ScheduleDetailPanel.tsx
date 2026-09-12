import React from 'react'
import StatusBadge from '@/Components/Shared/StatusBadge'
import { Visit } from './ScheduleData'
import ReusableSheet from '@/Components/ui/CustomUi/ReuseableSheet'

export default function ScheduleDetailPanel({ visit, techName, onClose, onOpenReport, onAssign, onChangeTime, onCancelVisit }: {
  visit: Visit; techName: string; onClose: () => void; onOpenReport: () => void; onAssign: (t: string, a: string) => void; onChangeTime?: () => void; onCancelVisit?: () => void
}) {
  const isDone = visit.status === 'Done'
  const isInProgress = visit.status === 'In progress'
  const isSkipped = visit.status === 'Skipped'

  const elapsedStr = (() => {
    if (!isInProgress) return ''
    const now = new Date()
    const [vh, vm] = visit.time.split(':').map(Number)
    const visitMins = vh * 60 + vm
    const nowMins = now.getHours() * 60 + now.getMinutes()
    const elapsed = Math.max(0, nowMins - visitMins)
    if (elapsed === 0) return 'just arrived'
    if (elapsed >= 60) return `${Math.floor(elapsed / 60)}h ${elapsed % 60}m`
    return `${elapsed}m`
  })()

  const titleNode = (
    <div className="font-semibold" style={{ fontSize: 16, color: '#16171A' }}>{visit.customer} · {visit.pool}</div>
  )
  const descNode = (
    <div className="flex items-center gap-2 mt-1">
      <span className="text-sm" style={{ color: '#9A9CA3' }}>Today, {visit.time}</span>
      <span style={{ color: '#D6D6D0' }}>·</span>
      <StatusBadge label={visit.status} status={visit.status === 'Done' ? 'green' : visit.status === 'In progress' ? 'blue' : visit.status === 'Skipped' ? 'red' : 'grey'} />
    </div>
  )

  const footerNode = (
    <div className="flex gap-2 flex-wrap w-full">
      {visit.status === 'Scheduled' && (
        <>
          <button onClick={() => { onAssign(visit.customer, visit.address || ''); onClose() }} className="text-sm font-medium px-4 rounded-lg cursor-pointer" style={{ height: 36, backgroundColor: '#F4F4F2', color: '#3A3B40' }}>Reassign</button>
          <button onClick={() => { onChangeTime?.(); onClose() }} className="text-sm font-medium px-4 rounded-lg cursor-pointer" style={{ height: 36, backgroundColor: '#F4F4F2', color: '#3A3B40' }}>Change time</button>
          <button className="text-sm font-medium px-4 rounded-lg cursor-pointer" style={{ height: 36, backgroundColor: '#EEF4FD', color: '#1668D6', border: '1px solid #D0E3F9' }}>Call customer</button>
          <button onClick={() => { onCancelVisit?.(); onClose() }} className="text-sm font-medium px-4 rounded-lg cursor-pointer" style={{ height: 36, backgroundColor: '#FDEEEC', color: '#D6493C' }}>Cancel visit</button>
        </>
      )}
      {visit.status === 'In progress' && (
        <>
          <button className="text-sm font-medium px-4 rounded-lg cursor-pointer" style={{ height: 36, backgroundColor: '#EEF4FD', color: '#1668D6', border: '1px solid #D0E3F9' }}>Call technician</button>
          <button className="text-sm font-medium px-4 rounded-lg cursor-pointer" style={{ height: 36, backgroundColor: '#F4F4F2', color: '#3A3B40' }}>Call customer</button>
        </>
      )}
      {visit.status === 'Skipped' && (
        <button onClick={() => { onAssign(visit.customer, visit.address); onClose() }}
          className="text-sm font-medium px-4 rounded-lg cursor-pointer" style={{ height: 36, backgroundColor: '#1668D6', color: '#ffffff' }}>
          Book another visit
        </button>
      )}
      {visit.status === 'Done' && (
        <>
          <button className="text-sm font-medium px-4 rounded-lg cursor-pointer" style={{ height: 36, backgroundColor: '#1668D6', color: '#ffffff' }}>Approve report</button>
          <button className="text-sm font-medium px-4 rounded-lg cursor-pointer" style={{ height: 36, backgroundColor: '#F4F4F2', color: '#3A3B40', border: '1px solid #E8E8E4' }}>Send back</button>
        </>
      )}
    </div>
  )

  return (
    <ReusableSheet
      open={true}
      onOpenChange={(open) => !open && onClose()}
      title={titleNode}
      description={descNode}
      side="right"
      width="sm:max-w-[400px]"
      footer={footerNode}
    >
      <div className="space-y-5 -mx-1">
        {/* Done */}
        {isDone && (
          <>
            <div className="text-sm" style={{ color: '#6B6D75' }}>
              Arrived {visit.arrivedAt || '—'} · Left {visit.leftAt || '—'} · {visit.photoCount ?? 0} photo{(visit.photoCount ?? 0) !== 1 ? 's' : ''}
            </div>

            {visit.readings && visit.readings.length > 0 && (
              <div>
                <div className="text-xs font-semibold uppercase tracking-wide mb-2" style={{ color: '#9A9CA3', letterSpacing: '0.07em' }}>Water readings</div>
                <div className="rounded-xl overflow-hidden" style={{ border: '1px solid #E8E8E4' }}>
                  {visit.readings.map((r, i) => {
                    const v = parseFloat(r.value)
                    const ok = v >= r.goodFrom && v <= r.goodTo
                    return (
                      <div key={r.label} className="flex items-center justify-between px-4"
                        style={{ height: 40, borderBottom: i < (visit.readings?.length ?? 0) - 1 ? '1px solid #F0F0EE' : 'none', backgroundColor: ok ? '#FFFFFF' : '#FFFBF2' }}>
                        <span className="text-sm" style={{ color: '#6B6D75' }}>{r.label}</span>
                        <div className="flex items-center gap-3">
                          <span className="text-sm font-medium tabular" style={{ color: ok ? '#16171A' : '#C77A0A' }}>
                            {r.value}{r.unit ? ' ' + r.unit : ''}
                          </span>
                          {ok
                            ? <svg width="14" height="14" viewBox="0 0 14 14" fill="none"><circle cx="7" cy="7" r="7" fill="#ECFAF4" /><path d="M4 7L6 9L10 5" stroke="#0F9F6E" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" /></svg>
                            : <span className="text-xs font-medium" style={{ color: '#C77A0A' }}>{parseFloat(r.value) < r.goodFrom ? '↓ Low' : '↑ High'}</span>
                          }
                        </div>
                      </div>
                    )
                  })}
                </div>
              </div>
            )}

            <div>
              <div className="text-xs font-semibold uppercase tracking-wide mb-2" style={{ color: '#9A9CA3', letterSpacing: '0.07em' }}>Who went</div>
              <div className="flex items-center gap-3">
                <div className="rounded-full flex items-center justify-center text-xs font-semibold" style={{ width: 32, height: 32, backgroundColor: '#EEF4FD', color: '#1668D6' }}>{visit.techInitials}</div>
                <span className="text-sm font-medium" style={{ color: '#16171A' }}>{techName}</span>
              </div>
            </div>

            <button onClick={onOpenReport}
              className="w-full text-sm font-medium rounded-xl py-2.5 transition-colors cursor-pointer"
              style={{ backgroundColor: '#EEF4FD', color: '#1668D6', border: '1px solid #D0E3F9' }}>
              See full report →
            </button>
          </>
        )}

        {/* In progress */}
        {isInProgress && (
          <>
            <div className="rounded-xl p-4" style={{ backgroundColor: '#EEF4FD', border: '1px solid #D0E3F9' }}>
              <div className="flex items-center justify-between mb-1">
                <div className="text-sm font-medium" style={{ color: '#1668D6' }}>On site now · {elapsedStr}</div>
              </div>
              <div className="text-xs" style={{ color: '#6B6D75' }}>Current step: Ongoing visit</div>
            </div>
            <div>
              <div className="text-xs font-semibold uppercase tracking-wide mb-2" style={{ color: '#9A9CA3', letterSpacing: '0.07em' }}>Technician</div>
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="rounded-full flex items-center justify-center text-xs font-semibold" style={{ width: 32, height: 32, backgroundColor: '#EEF4FD', color: '#1668D6' }}>{visit.techInitials}</div>
                  <span className="text-sm font-medium" style={{ color: '#16171A' }}>{techName}</span>
                </div>
                <button className="text-xs font-medium px-3 rounded-lg cursor-pointer" style={{ height: 30, backgroundColor: '#EEF4FD', color: '#1668D6', border: '1px solid #D0E3F9' }}>Call</button>
              </div>
            </div>
            <div>
              <div className="text-xs font-semibold uppercase tracking-wide mb-2" style={{ color: '#9A9CA3', letterSpacing: '0.07em' }}>Customer</div>
              <div className="text-sm font-medium" style={{ color: '#16171A' }}>{visit.customer}</div>
              {visit.phone && (
                <div className="flex items-center gap-3 mt-1.5">
                  <span className="text-sm" style={{ color: '#6B6D75' }}>{visit.phone}</span>
                  <button className="text-xs font-medium px-3 rounded-lg cursor-pointer" style={{ height: 28, backgroundColor: '#F4F4F2', color: '#3A3B40' }}>Call</button>
                </div>
              )}
            </div>
          </>
        )}

        {/* Skipped */}
        {isSkipped && (
          <>
            <div className="rounded-xl p-4" style={{ backgroundColor: '#FDF5F5', border: '1px solid #F5D0CC' }}>
              <div className="text-sm font-semibold mb-1" style={{ color: '#D6493C' }}>Visit skipped</div>
              <div className="text-sm" style={{ color: '#6B6D75' }}>{visit.skipReason}</div>
            </div>
            <div>
              <div className="text-xs font-semibold uppercase tracking-wide mb-2" style={{ color: '#9A9CA3', letterSpacing: '0.07em' }}>Customer</div>
              <div className="text-sm font-medium" style={{ color: '#16171A' }}>{visit.customer}</div>
              {visit.phone && (
                <div className="flex items-center gap-3 mt-1.5">
                  <span className="text-sm" style={{ color: '#6B6D75' }}>{visit.phone}</span>
                  <button className="text-xs font-medium px-3 rounded-lg cursor-pointer" style={{ height: 28, backgroundColor: '#EEF4FD', color: '#1668D6', border: '1px solid #D0E3F9' }}>Call</button>
                </div>
              )}
            </div>
          </>
        )}

        {/* Scheduled */}
        {visit.status === 'Scheduled' && (
          <>
            <div>
              <div className="text-xs font-semibold uppercase tracking-wide mb-2" style={{ color: '#9A9CA3', letterSpacing: '0.07em' }}>Customer</div>
              <div className="text-sm font-medium" style={{ color: '#16171A' }}>{visit.customer}</div>
              <div className="text-sm mt-0.5" style={{ color: '#6B6D75' }}>{visit.address}</div>
              {visit.phone && (
                <div className="flex items-center gap-3 mt-2">
                  <span className="text-sm" style={{ color: '#6B6D75' }}>{visit.phone}</span>
                  <button className="text-xs font-medium px-3 rounded-lg cursor-pointer" style={{ height: 28, backgroundColor: '#EEF4FD', color: '#1668D6', border: '1px solid #D0E3F9' }}>Call</button>
                </div>
              )}
            </div>
            {visit.access && (
              <div>
                <div className="text-xs font-semibold uppercase tracking-wide mb-2" style={{ color: '#9A9CA3', letterSpacing: '0.07em' }}>Getting in</div>
                <div className="text-sm" style={{ color: '#3A3B40' }}>{visit.access}</div>
              </div>
            )}
            <div>
              <div className="text-xs font-semibold uppercase tracking-wide mb-2" style={{ color: '#9A9CA3', letterSpacing: '0.07em' }}>The pool</div>
              <div className="text-sm font-medium" style={{ color: '#16171A' }}>{visit.pool}</div>
              <div className="text-xs mt-0.5" style={{ color: '#9A9CA3' }}>Last visit 17 August by Carlos Martínez</div>
            </div>
            {visit.what && (
              <div>
                <div className="text-xs font-semibold uppercase tracking-wide mb-2" style={{ color: '#9A9CA3', letterSpacing: '0.07em' }}>What needs doing</div>
                <div className="text-sm" style={{ color: '#3A3B40', whiteSpace: 'pre-line' }}>{visit.what}</div>
              </div>
            )}
            {visit.officeNote && (
              <div className="rounded-xl p-4" style={{ backgroundColor: '#FAFAF9', border: '1px solid #E8E8E4' }}>
                <div className="flex items-center gap-2 mb-2">
                  <div className="text-xs font-semibold uppercase tracking-wide" style={{ color: '#9A9CA3', letterSpacing: '0.07em' }}>Note from the office</div>
                  <svg width="12" height="12" viewBox="0 0 12 12" fill="none" style={{ color: '#9A9CA3' }}><rect x="2" y="5" width="8" height="6" rx="1" stroke="currentColor" strokeWidth="1.2" /><path d="M4 5V3.5a2 2 0 1 1 4 0V5" stroke="currentColor" strokeWidth="1.2" /></svg>
                </div>
                <p className="text-sm" style={{ color: '#3A3B40' }}>"{visit.officeNote}"</p>
              </div>
            )}
            <div>
              <div className="text-xs font-semibold uppercase tracking-wide mb-2" style={{ color: '#9A9CA3', letterSpacing: '0.07em' }}>Who's going</div>
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="rounded-full flex items-center justify-center text-xs font-semibold" style={{ width: 32, height: 32, backgroundColor: '#EEF4FD', color: '#1668D6' }}>{visit.techInitials}</div>
                  <span className="text-sm font-medium" style={{ color: '#16171A' }}>{techName}</span>
                </div>
                <button
                  onClick={() => { onAssign(visit.customer, visit.address || ''); onClose() }}
                  className="text-xs font-medium px-3 rounded-lg cursor-pointer"
                  style={{ height: 28, backgroundColor: '#F4F4F2', color: '#3A3B40' }}>
                  Change
                </button>
              </div>
            </div>
          </>
        )}
      </div>
    </ReusableSheet>
  )
}

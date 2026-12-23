import { useNavigate } from 'react-router-dom'
import StatusBadge from '@/Components/Shared/StatusBadge'
import SpinLoader from '@/Components/ui/CustomUi/SpinLoader'
import ReusableSheet from '@/Components/ui/CustomUi/ReuseableSheet'
import { IVisit } from '@/types'
import { nameOf, STATUS_BADGE, STATUS_LABEL } from './visitHelpers'
import { useGetVisitByIdQuery, useRecordExtraVisitAllowanceMutation, useRestoreVisitMutation } from '@/redux/features/visits/visitsApi'
import tryCatchWrapper from '@/utils/tryCatchWrapper'
import { toast } from 'sonner'
import { REPLAN_REASONS } from './ReplanVisitModal'

interface Props {
  visitId: string
  onClose: () => void
  onReassign: (visit: IVisit) => void
  onChangeTime: (visit: IVisit) => void
  onCancelVisit: (visit: IVisit) => void
  onCouldNotGoAhead: (visit: IVisit) => void
}

export default function ScheduleDetailPanel({ visitId, onClose, onReassign, onChangeTime, onCancelVisit, onCouldNotGoAhead }: Props) {
  const { data, isFetching } = useGetVisitByIdQuery(visitId)
  const [restoreVisit, { isLoading: isRestoring }] = useRestoreVisitMutation()
  const [recordAllowance, { isLoading: isRecording }] = useRecordExtraVisitAllowanceMutation()
  const navigate = useNavigate()
  const details = data?.data

  const handleRestore = async () => {
    const res = await tryCatchWrapper(
      restoreVisit,
      { params: { id: visitId } },
      { toastLoadingMessage: 'Restoring visit...', toastSuccessMessage: 'Visit restored' }
    )
    if (res?.success) onClose()
  }

  const handleApplyAllowance = async () => {
    const res = await tryCatchWrapper(
      recordAllowance,
      { params: { id: visitId } },
      { showToast: false }
    )
    if (!res?.success) {
      // tryCatchWrapper stays silent here, so show the backend message (e.g. "Completed extra visit required").
      toast.error(res?.message || 'Could not apply the free extra visit')
      return
    }
    const r = res.data
    if (r.alreadyRecorded) toast.info('This visit was already counted as the free extra visit')
    else if (r.free) toast.success('Free extra visit applied')
    else toast.info('The free extra visit for this year is used, a pending charge was created for review')
  }

  if (isFetching || !details) {
    return (
      <ReusableSheet open onOpenChange={(open) => !open && onClose()} title="Visit" side="right" width="sm:max-w-[400px]">
        <div className="py-20 flex justify-center">
          <SpinLoader />
        </div>
      </ReusableSheet>
    )
  }

  const { visit, report, equipment, officeNote, lastVisit } = details
  const isActive = ['SCHEDULED', 'ASSIGNED', 'EN_ROUTE', 'IN_PROGRESS'].includes(visit.status)
  const canCancel = ['SCHEDULED', 'ASSIGNED', 'EN_ROUTE', 'IN_PROGRESS'].includes(visit.status)
  const canReassignOrReschedule = ['SCHEDULED', 'ASSIGNED'].includes(visit.status)
  const isReportable = ['SUBMITTED', 'COMPLETED'].includes(visit.status)
  const techName = nameOf(visit.technicianId)
  // Q-22: the free visit applies to EXTRA only (default policy visitTypes ['EXTRA']); EMERGENCY would be refused.
  const canApplyAllowance = visit.status === 'COMPLETED' && visit.type === 'EXTRA'

  const titleNode = (
    <div className="font-semibold" style={{ fontSize: 16, color: '#16171A' }}>
      {nameOf(visit.customerId)} · {nameOf(visit.poolId)}
    </div>
  )
  const descNode = (
    <div className="flex items-center gap-2 mt-1">
      <span className="text-sm" style={{ color: '#9A9CA3' }}>
        {new Date(visit.scheduledAt).toLocaleDateString()} at {new Date(visit.scheduledAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
      </span>
      <span style={{ color: '#D6D6D0' }}>·</span>
      <StatusBadge label={STATUS_LABEL[visit.status] || visit.status} status={STATUS_BADGE[visit.status] || 'grey'} />
    </div>
  )

  const footerNode = (
    <div className="flex gap-2 flex-wrap w-full">
      {canReassignOrReschedule && (
        <>
          <button onClick={() => { onReassign(visit); onClose() }} className="text-sm font-medium px-4 rounded-lg cursor-pointer" style={{ height: 36, backgroundColor: '#F4F4F2', color: '#3A3B40' }}>
            {visit.technicianId ? 'Reassign' : 'Assign'}
          </button>
          <button onClick={() => { onChangeTime(visit); onClose() }} className="text-sm font-medium px-4 rounded-lg cursor-pointer" style={{ height: 36, backgroundColor: '#F4F4F2', color: '#3A3B40' }}>
            Change time
          </button>
          <button onClick={() => { onCouldNotGoAhead(visit); onClose() }} className="text-sm font-medium px-4 rounded-lg cursor-pointer" style={{ height: 36, backgroundColor: '#FEF6E7', color: '#C77A0A' }}>
            Could not go ahead
          </button>
        </>
      )}
      {canCancel && (
        <button onClick={() => { onCancelVisit(visit); onClose() }} className="text-sm font-medium px-4 rounded-lg cursor-pointer" style={{ height: 36, backgroundColor: '#FDEEEC', color: '#D6493C' }}>
          Cancel visit
        </button>
      )}
      {canApplyAllowance && (
        <button onClick={handleApplyAllowance} disabled={isRecording} className="text-sm font-medium px-4 rounded-lg cursor-pointer" style={{ height: 36, backgroundColor: '#EEF4FD', color: '#1668D6', border: '1px solid #D0E3F9' }}>
          {isRecording ? 'Applying...' : 'Apply free extra visit'}
        </button>
      )}
      {visit.status === 'CANCELLED' && new Date(visit.scheduledAt) > new Date() && (
        <button onClick={handleRestore} disabled={isRestoring} className="text-sm font-medium px-4 rounded-lg cursor-pointer" style={{ height: 36, backgroundColor: '#1668D6', color: '#ffffff' }}>
          {isRestoring ? 'Restoring...' : 'Restore visit'}
        </button>
      )}
    </div>
  )

  return (
    <ReusableSheet open onOpenChange={(open) => !open && onClose()} title={titleNode} description={descNode} side="right" width="sm:max-w-[400px]" footer={footerNode}>
      <div className="space-y-5 -mx-1">
        {(visit.replans?.length ?? 0) > 0 && (
          <div className="rounded-xl px-3 py-2.5 text-sm" style={{ backgroundColor: '#FEF6E7', color: '#7A5B14' }}>
            <div className="text-xs font-semibold uppercase tracking-wide mb-1">Could not go ahead</div>
            {visit.replans!.map((r, i) => (
              <div key={i}>
                {new Date(r.at).toLocaleDateString()}: {REPLAN_REASONS.find((x) => x.code === r.reasonCode)?.label || r.reasonCode}
                {r.reason ? ` — ${r.reason}` : ''}
              </div>
            ))}
          </div>
        )}
        {isReportable && (
          <>
            <div className="text-sm" style={{ color: '#6B6D75' }}>
              Arrived {visit.startedAt ? new Date(visit.startedAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : '—'} · Left{' '}
              {visit.fieldCompletedAt ? new Date(visit.fieldCompletedAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : '—'}
              {report ? ` · ${report.beforePhotos.length + report.afterPhotos.length} photo${report.beforePhotos.length + report.afterPhotos.length !== 1 ? 's' : ''}` : ''}
            </div>

            {report && report.waterReadings.length > 0 && (
              <div>
                <div className="text-xs font-semibold uppercase tracking-wide mb-2" style={{ color: '#9A9CA3', letterSpacing: '0.07em' }}>Water readings</div>
                <div className="rounded-xl overflow-hidden" style={{ border: '1px solid #E8E8E4' }}>
                  {report.waterReadings.map((r, i) => (
                    <div key={r.name} className="flex items-center justify-between px-4" style={{ height: 40, borderBottom: i < report.waterReadings.length - 1 ? '1px solid #F0F0EE' : 'none' }}>
                      <span className="text-sm" style={{ color: '#6B6D75' }}>{r.name}</span>
                      <span className="text-sm font-medium tabular" style={{ color: '#16171A' }}>
                        {r.value}{r.unit ? ` ${r.unit}` : ''}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            <div>
              <div className="text-xs font-semibold uppercase tracking-wide mb-2" style={{ color: '#9A9CA3', letterSpacing: '0.07em' }}>Who went</div>
              <div className="flex items-center gap-3">
                <div className="rounded-full flex items-center justify-center text-xs font-semibold" style={{ width: 32, height: 32, backgroundColor: '#EEF4FD', color: '#1668D6' }}>
                  {techName.split(' ').map((n) => n[0]).join('').slice(0, 2)}
                </div>
                <span className="text-sm font-medium" style={{ color: '#16171A' }}>{techName}</span>
              </div>
            </div>

            {report && (
              <button
                onClick={() => navigate(`/admin/visit-reports/${report._id}`)}
                className="w-full text-sm font-medium rounded-xl py-2.5 transition-colors cursor-pointer"
                style={{ backgroundColor: '#EEF4FD', color: '#1668D6', border: '1px solid #D0E3F9' }}
              >
                See full report →
              </button>
            )}
          </>
        )}

        {visit.status === 'IN_PROGRESS' && (
          <div className="rounded-xl p-4" style={{ backgroundColor: '#EEF4FD', border: '1px solid #D0E3F9' }}>
            <div className="text-sm font-medium" style={{ color: '#1668D6' }}>On site now</div>
            <div className="text-xs mt-0.5" style={{ color: '#6B6D75' }}>
              Started {visit.startedAt ? new Date(visit.startedAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : '—'}
            </div>
          </div>
        )}

        {visit.status === 'CANCELLED' && (
          <div className="rounded-xl p-4" style={{ backgroundColor: '#FDF5F5', border: '1px solid #F5D0CC' }}>
            <div className="text-sm font-semibold mb-1" style={{ color: '#D6493C' }}>Visit cancelled</div>
            <div className="text-sm" style={{ color: '#6B6D75' }}>{visit.cancelReason || visit.cancelReasonCode || '—'}</div>
          </div>
        )}

        {visit.status === 'MISSED' && (
          <div className="rounded-xl p-4" style={{ backgroundColor: '#FDF5F5', border: '1px solid #F5D0CC' }}>
            <div className="text-sm font-semibold" style={{ color: '#D6493C' }}>Visit missed</div>
          </div>
        )}

        {isActive && (
          <>
            <div>
              <div className="text-xs font-semibold uppercase tracking-wide mb-2" style={{ color: '#9A9CA3', letterSpacing: '0.07em' }}>Customer</div>
              <div className="text-sm font-medium" style={{ color: '#16171A' }}>{nameOf(visit.customerId)}</div>
              {visit.customerId && typeof visit.customerId === 'object' && visit.customerId.phone && (
                <div className="text-sm mt-0.5" style={{ color: '#6B6D75' }}>{visit.customerId.phone}</div>
              )}
            </div>

            {visit.notes && (
              <div>
                <div className="text-xs font-semibold uppercase tracking-wide mb-2" style={{ color: '#9A9CA3', letterSpacing: '0.07em' }}>What needs doing</div>
                <div className="text-sm" style={{ color: '#3A3B40', whiteSpace: 'pre-line' }}>{visit.notes}</div>
              </div>
            )}

            {officeNote && (
              <div className="rounded-xl p-4" style={{ backgroundColor: '#FAFAF9', border: '1px solid #E8E8E4' }}>
                <div className="text-xs font-semibold uppercase tracking-wide mb-2" style={{ color: '#9A9CA3', letterSpacing: '0.07em' }}>Note from the office</div>
                <p className="text-sm" style={{ color: '#3A3B40' }}>&quot;{officeNote}&quot;</p>
              </div>
            )}

            {lastVisit && (
              <div className="text-xs" style={{ color: '#9A9CA3' }}>
                Last visit {new Date(lastVisit.date).toLocaleDateString()}{lastVisit.technician ? ` by ${lastVisit.technician}` : ''}
              </div>
            )}

            {equipment.length > 0 && (
              <div>
                <div className="text-xs font-semibold uppercase tracking-wide mb-2" style={{ color: '#9A9CA3', letterSpacing: '0.07em' }}>Equipment</div>
                <div className="text-sm space-y-1" style={{ color: '#3A3B40' }}>
                  {equipment.map((e) => (
                    <div key={e._id}>
                      {e.type}{e.condition === 'POOR' || e.status === 'REPAIR_NEEDED' ? ' — needs attention' : ''}
                    </div>
                  ))}
                </div>
              </div>
            )}

            <div>
              <div className="text-xs font-semibold uppercase tracking-wide mb-2" style={{ color: '#9A9CA3', letterSpacing: '0.07em' }}>Who&apos;s going</div>
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="rounded-full flex items-center justify-center text-xs font-semibold" style={{ width: 32, height: 32, backgroundColor: '#EEF4FD', color: '#1668D6' }}>
                    {visit.technicianId ? techName.split(' ').map((n) => n[0]).join('').slice(0, 2) : '—'}
                  </div>
                  <span className="text-sm font-medium" style={{ color: '#16171A' }}>{visit.technicianId ? techName : 'Unassigned'}</span>
                </div>
                {canReassignOrReschedule && (
                  <button onClick={() => { onReassign(visit); onClose() }} className="text-xs font-medium px-3 rounded-lg cursor-pointer" style={{ height: 28, backgroundColor: '#F4F4F2', color: '#3A3B40' }}>
                    Change
                  </button>
                )}
              </div>
              {visit.autoAssignReason && (
                <p className="text-xs mt-2" style={{ color: '#C77A0A' }}>{visit.autoAssignReason}</p>
              )}
            </div>
          </>
        )}
      </div>
    </ReusableSheet>
  )
}

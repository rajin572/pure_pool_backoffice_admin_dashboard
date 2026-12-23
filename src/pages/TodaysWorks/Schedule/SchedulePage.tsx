import { useState } from 'react'
import PageWraper from '@/Components/ui/CustomUi/PageWraper'
import ReusableTable, { Column } from '@/Components/ui/CustomUi/ReuseableTable'
import SpinLoader from '@/Components/ui/CustomUi/SpinLoader'
import StatusBadge from '@/Components/Shared/StatusBadge'
import { IVisit, IScheduleBoardSlot } from '@/types'
import NewJobModal from '@/Components/Schedule/NewJobModal'
import AssignJobModal from '@/Components/Schedule/AssignJobModal'
import ScheduleDetailPanel from '@/Components/Schedule/ScheduleDetailPanel'
import ScheduleCalendarPopover from '@/Components/Schedule/ScheduleCalendarPopover'
import { EyeBtn } from '@/Components/Schedule/VisitMenu'
import { nameOf, STATUS_BADGE, STATUS_LABEL } from '@/Components/Schedule/visitHelpers'
import ReuseSearchInput from '@/Components/ui/CustomUi/ReuseForm/ReuseSearchInput'
import { DatePicker } from '@/Components/ui/CustomUi/ReuseForm/ReuseDatePicker'
import ChangeVisitTimeModal from '@/Components/Schedule/ChangeVisitTimeModal'
import ReplanVisitModal from '@/Components/Schedule/ReplanVisitModal'
import CancelVisitModal from '@/Components/Schedule/CancelVisitModal'
import { useGetScheduleBoardQuery, useBulkAssignVisitsMutation } from '@/redux/features/visits/visitsApi'
import tryCatchWrapper from '@/utils/tryCatchWrapper'

const pad = (n: number) => String(n).padStart(2, '0')
const toISODate = (d: Date) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`

export default function SchedulePage() {
  const [selectedDate, setSelectedDate] = useState<Date>(new Date())
  const [search, setSearch] = useState('')

  const [detailVisitId, setDetailVisitId] = useState<string | null>(null)
  const [showNewJob, setShowNewJob] = useState(false)
  const [assignVisit, setAssignVisit] = useState<IVisit | null>(null)
  const [changeTimeVisit, setChangeTimeVisit] = useState<IVisit | null>(null)
  const [cancelVisit, setCancelVisit] = useState<IVisit | null>(null)
  const [replanVisit, setReplanVisit] = useState<IVisit | null>(null)

  const { data, isFetching } = useGetScheduleBoardQuery({ date: toISODate(selectedDate), search: search || undefined }, { refetchOnMountOrArgChange: true })
  const board = data?.data
  const [bulkAssign, { isLoading: isAutoAssigning }] = useBulkAssignVisitsMutation()

  const isToday = selectedDate.toDateString() === new Date().toDateString()
  const dateStr = selectedDate.toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long' })

  const handlePrevDay = () => {
    const d = new Date(selectedDate)
    d.setDate(d.getDate() - 1)
    setSelectedDate(d)
  }
  const handleNextDay = () => {
    const d = new Date(selectedDate)
    d.setDate(d.getDate() + 1)
    setSelectedDate(d)
  }
  const handleToday = () => setSelectedDate(new Date())

  const handleAutoAssignAll = async () => {
    await tryCatchWrapper(
      bulkAssign,
      { body: { date: toISODate(selectedDate) } },
      { toastLoadingMessage: 'Auto-assigning jobs...', toastSuccessMessage: 'Jobs assigned where possible' }
    )
  }

  const getColumns = (): Column<IScheduleBoardSlot>[] => [
    {
      header: 'Time',
      accessorKey: 'visit',
      width: 60,
      cellClassName: 'tabular-nums font-medium text-[#9A9CA3]',
      render: (_, row) => new Date(row.visit.scheduledAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    },
    {
      header: 'Customer',
      accessorKey: 'visit',
      cellClassName: 'font-medium text-[#16171A]',
      render: (_, row) => nameOf(row.visit.customerId),
    },
    {
      header: 'Pool',
      accessorKey: 'visit',
      cellClassName: 'text-[#6B6D75]',
      render: (_, row) => nameOf(row.visit.poolId),
    },
    {
      header: 'Status',
      accessorKey: 'visit',
      cellClassName: 'text-right',
      width: 120,
      render: (_, row) => <StatusBadge label={STATUS_LABEL[row.visit.status] || row.visit.status} status={STATUS_BADGE[row.visit.status] || 'grey'} />,
    },
    {
      header: 'Actions',
      accessorKey: 'visit',
      cellClassName: 'text-right',
      width: 60,
      render: (_, row) => (
        <div className="flex items-center justify-end" onClick={(e) => e.stopPropagation()}>
          <EyeBtn onClick={() => setDetailVisitId(row.visit._id)} title="View details" />
        </div>
      ),
    },
  ]

  const headerActions = (
    <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 w-full sm:w-auto">
      <ReuseSearchInput setSearch={setSearch} placeholder="Search customer, pool, or technician..." className="w-full sm:w-[320px]" showIcon={false} />
      <ScheduleCalendarPopover value={selectedDate} onSelect={setSelectedDate} />
    </div>
  )

  return (
    <>
      <PageWraper title="Schedule" description="Who is visiting which pools today" actions={headerActions}>
        <div className="flex flex-wrap items-center gap-2 sm:gap-3 mb-6">
          <button
            onClick={handlePrevDay}
            className="rounded-lg flex items-center justify-center text-sm cursor-pointer hover:bg-gray-200 transition-colors shrink-0"
            style={{ width: 40, height: 40, border: '1px solid #E8E8E4', backgroundColor: '#FFFFFF', color: '#3A3B40' }}
          >
            {'<'}
          </button>
          <DatePicker
            value={selectedDate}
            onChange={(d) => d && setSelectedDate(d)}
            displayText={dateStr}
            className="p-0 w-auto justify-center"
            triggerClassName="h-10 px-3 sm:px-4 text-xs sm:text-sm font-medium text-[#16171A] border-[#E8E8E4] bg-white rounded-lg hover:bg-gray-50 shadow-none cursor-pointer min-w-[160px] sm:min-w-[200px] justify-center"
          />
          <button
            onClick={handleNextDay}
            className="rounded-lg flex items-center justify-center text-sm cursor-pointer hover:bg-gray-200 transition-colors shrink-0"
            style={{ width: 40, height: 40, border: '1px solid #E8E8E4', backgroundColor: '#FFFFFF', color: '#3A3B40' }}
          >
            {'>'}
          </button>
          {!isToday && (
            <button
              onClick={handleToday}
              className="text-sm font-medium px-3 rounded-lg cursor-pointer hover:bg-blue-100 transition-colors shrink-0"
              style={{ height: 40, backgroundColor: '#EEF4FD', color: '#1668D6', border: '1px solid #D0E3F9' }}
            >
              Today
            </button>
          )}
        </div>

        {isFetching && !board ? (
          <div className="py-20 flex justify-center">
            <SpinLoader />
          </div>
        ) : board ? (
          <>
            {(board.unassigned.length > 0 || board.requestsToSchedule.length > 0) && (
              <div className="rounded-xl mb-6 overflow-hidden" style={{ border: '1px solid #E8E8E4', backgroundColor: '#FDF6EA' }}>
                <div className="px-4 sm:px-5 py-3 sm:py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3" style={{ borderBottom: '1px solid #E8E8E4' }}>
                  <div className="flex items-center gap-2">
                    <div className="rounded-full" style={{ width: 8, height: 8, backgroundColor: '#C77A0A', flexShrink: 0 }} />
                    <span className="text-sm font-semibold" style={{ color: '#C77A0A' }}>{board.unassigned.length} job(s) not yet assigned</span>
                  </div>
                  <div className="flex items-center gap-2 self-start sm:self-auto">
                    {board.unassigned.length > 0 && (
                      <button
                        onClick={handleAutoAssignAll}
                        disabled={isAutoAssigning}
                        className="text-xs font-medium px-3 rounded-lg cursor-pointer hover:bg-gray-100 transition-colors"
                        style={{ height: 30, backgroundColor: '#FFFFFF', color: '#3A3B40', border: '1px solid #E8E8E4' }}
                      >
                        {isAutoAssigning ? 'Assigning...' : 'Auto-assign all'}
                      </button>
                    )}
                    <button
                      onClick={() => setShowNewJob(true)}
                      className="text-xs font-medium px-3 rounded-lg cursor-pointer hover:bg-blue-50 transition-colors"
                      style={{ height: 30, backgroundColor: '#FFFFFF', color: '#1668D6', border: '1px solid #D0E3F9' }}
                    >
                      + New job
                    </button>
                  </div>
                </div>
                <div style={{ backgroundColor: '#FFFFFF' }}>
                  {board.unassigned.map((visit, i) => (
                    <div
                      key={visit._id}
                      className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 px-4 sm:px-5 py-3 sm:py-0 sm:h-[52px] cursor-pointer hover:bg-gray-50/70"
                      style={{ borderBottom: i < board.unassigned.length - 1 || board.requestsToSchedule.length > 0 ? '1px solid #E8E8E4' : 'none' }}
                      onClick={() => setDetailVisitId(visit._id)}
                    >
                      <div className="min-w-0">
                        <span className="text-sm font-medium" style={{ color: '#16171A' }}>
                          {visit.title || visit.category || visit.type} · {nameOf(visit.customerId)}
                        </span>
                        <span className="text-xs sm:text-sm block sm:inline sm:ml-2" style={{ color: '#9A9CA3' }}>
                          {nameOf(visit.poolId)}
                          {visit.autoAssignReason ? ` — ${visit.autoAssignReason}` : ''}
                        </span>
                      </div>
                      <button
                        onClick={(e) => {
                          e.stopPropagation()
                          setAssignVisit(visit)
                        }}
                        className="text-xs font-medium px-3 rounded-lg cursor-pointer hover:bg-blue-100 transition-colors self-start sm:self-auto shrink-0"
                        style={{ height: 32, backgroundColor: '#EEF4FD', color: '#1668D6', border: '1px solid #D0E3F9' }}
                      >
                        Assign
                      </button>
                    </div>
                  ))}
                  {board.requestsToSchedule.map((req, i) => (
                    <div
                      key={req._id}
                      className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 px-4 sm:px-5 py-3 sm:py-0 sm:h-[52px]"
                      style={{ borderBottom: i < board.requestsToSchedule.length - 1 ? '1px solid #E8E8E4' : 'none' }}
                    >
                      <div className="min-w-0">
                        <span className="text-sm font-medium" style={{ color: '#16171A' }}>
                          {req.kind.replace('_', ' ')} · {req.customerId?.name || '—'}
                        </span>
                        <span className="text-xs sm:text-sm block sm:inline sm:ml-2" style={{ color: '#9A9CA3' }}>
                          {req.poolId?.name || '—'} — not yet scheduled as a job
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            <div className="space-y-6">
              {board.technicians.length === 0 ? (
                <div className="py-10 text-center text-sm text-[#6B6D75]">No technicians working on this day.</div>
              ) : (
                board.technicians.map((tech) => (
                  <div key={tech.technicianId} className="rounded-xl overflow-hidden" style={{ border: '1px solid #E8E8E4', backgroundColor: '#FFFFFF', boxShadow: '0 1px 4px rgba(0,0,0,0.04)' }}>
                    <div className="flex items-center justify-between px-5 py-4" style={{ borderBottom: '1px solid #E8E8E4', backgroundColor: '#FBFBFA' }}>
                      <div>
                        <span className="font-semibold text-sm" style={{ color: '#16171A' }}>{tech.name}</span>
                        {tech.area && <span className="text-sm ml-2" style={{ color: '#9A9CA3' }}>· {tech.area}</span>}
                      </div>
                      <span className="text-sm tabular font-medium" style={{ color: '#6B6D75' }}>{tech.done} of {tech.total} done</span>
                    </div>
                    <div className="[&_tr:nth-child(even)]:bg-[#FAFAF9] [&_tr:nth-child(odd)]:bg-[#FFFFFF]">
                      {tech.visits.length === 0 ? (
                        <div className="py-6 text-center text-sm text-[#9A9CA3]">No visits today.</div>
                      ) : (
                        <ReusableTable columns={getColumns()} data={tech.visits} hideHeader onRowClick={(row) => setDetailVisitId(row.visit._id)} />
                      )}
                    </div>
                  </div>
                ))
              )}
            </div>
          </>
        ) : null}
      </PageWraper>

      {detailVisitId && (
        <ScheduleDetailPanel
          visitId={detailVisitId}
          onClose={() => setDetailVisitId(null)}
          onReassign={setAssignVisit}
          onChangeTime={setChangeTimeVisit}
          onCancelVisit={setCancelVisit}
          onCouldNotGoAhead={setReplanVisit}
        />
      )}

      {showNewJob && <NewJobModal onClose={() => setShowNewJob(false)} onDone={() => setShowNewJob(false)} />}

      {assignVisit && <AssignJobModal open={!!assignVisit} visit={assignVisit} onClose={() => setAssignVisit(null)} />}

      {changeTimeVisit && <ChangeVisitTimeModal open={!!changeTimeVisit} visit={changeTimeVisit} onClose={() => setChangeTimeVisit(null)} />}

      {replanVisit && <ReplanVisitModal visit={replanVisit} onClose={() => setReplanVisit(null)} />}

      {cancelVisit && <CancelVisitModal open={!!cancelVisit} visit={cancelVisit} onClose={() => setCancelVisit(null)} />}
    </>
  )
}

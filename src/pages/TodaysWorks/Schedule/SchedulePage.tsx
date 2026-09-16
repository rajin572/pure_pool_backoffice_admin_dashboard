import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import PageWraper from '@/Components/ui/CustomUi/PageWraper'
import ReusableTable, { Column } from '@/Components/ui/CustomUi/ReuseableTable'
import StatusBadge from '@/Components/Shared/StatusBadge'
import { Visit, techSchedules, unassigned } from '@/Components/Schedule/ScheduleData'
import NewJobModal from '@/Components/Schedule/NewJobModal'
import AssignJobModal from '@/Components/Schedule/AssignJobModal'
import ScheduleDetailPanel from '@/Components/Schedule/ScheduleDetailPanel'
import { EyeBtn } from '@/Components/Schedule/VisitMenu'
import ReuseSearchInput from '@/Components/ui/CustomUi/ReuseForm/ReuseSearchInput'
import { DatePicker } from '@/Components/ui/CustomUi/ReuseForm/ReuseDatePicker'
import ChangeVisitTimeModal from '@/Components/Schedule/ChangeVisitTimeModal'
import CancelVisitModal from '@/Components/Schedule/CancelVisitModal'
// TODO: wire to useGetSchedulesQuery once the endpoint exists.
// import { useGetSchedulesQuery } from '@/redux/features/schedule/scheduleApi'

export default function SchedulePage() {
  const navigate = useNavigate()
  const [selectedDate, setSelectedDate] = useState<Date>(new Date())
  const [detailVisit, setDetailVisit] = useState<{ visit: Visit; techName: string } | null>(null)
  const [showNewJob, setShowNewJob] = useState(false)
  const [assignJob, setAssignJob] = useState<{ title: string; address: string } | null>(null)
  const [changeTimeJob, setChangeTimeJob] = useState<{ visit: Visit; techName: string } | null>(null)
  const [cancelVisitJob, setCancelVisitJob] = useState<{ visit: Visit; techName: string } | null>(null)
  const [queueJobs, setQueueJobs] = useState(unassigned)

  const [search, setSearch] = useState('')

  // TODO: wire to useGetSchedulesQuery once the endpoint exists.
  // const [currentPage, setCurrentPage] = useState(1)
  // const { data, isFetching } = useGetSchedulesQuery({ page: currentPage, limit: 10, search, date: selectedDate.toISOString() })

  const isToday = selectedDate.toDateString() === new Date().toDateString()
  const dateStr = selectedDate.toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long' })

  const onAssign = (title: string, address: string) => {
    setAssignJob({ title, address })
  }

  const getColumns = (techName: string): Column<Visit>[] => [
    {
      header: 'Time',
      accessorKey: 'time',
      width: 60,
      cellClassName: 'tabular-nums font-medium text-[#9A9CA3]',
      render: (v) => v as string
    },
    {
      header: 'Customer',
      accessorKey: 'customer',
      cellClassName: 'font-medium text-[#16171A]',
      render: (v) => v as string
    },
    {
      header: 'Pool',
      accessorKey: 'pool',
      cellClassName: 'text-[#6B6D75]',
      render: (v) => v as string
    },
    {
      header: 'Status',
      accessorKey: 'status',
      cellClassName: 'text-right',
      width: 120,
      render: (v) => <StatusBadge label={v as string} status={v === 'Done' ? 'green' : v === 'In progress' ? 'blue' : v === 'Skipped' ? 'red' : 'grey'} />
    },
    {
      header: 'Actions',
      accessorKey: 'time',
      cellClassName: 'text-right',
      width: 60,
      render: (_, visit) => (
        <div className="flex items-center justify-end" onClick={e => e.stopPropagation()}>
          <EyeBtn onClick={() => setDetailVisit({ visit, techName })} title="View details" />
        </div>
      )
    }
  ]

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

  const handleToday = () => {
    setSelectedDate(new Date())
  }

  const headerActions = (
    <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 w-full sm:w-auto">
      <ReuseSearchInput
        setSearch={setSearch}
        placeholder="Search customer, pool, or technician..."
        className="w-full sm:w-[320px]"
        showIcon={false}
      />
      <DatePicker
        value={selectedDate}
        onChange={(d) => {
          if (d) setSelectedDate(d)
        }}
        displayText="Full calendar"
        className="p-0 w-auto justify-start"
        triggerClassName="bg-[#F5F5F5] border-[#E5E5E5] text-base font-medium px-4 text-[#16171A] rounded-md shadow-none hover:bg-gray-200/50 justify-center"
      />
    </div>
  )

  return (
    <>
      <PageWraper title="Schedule" description="Who is visiting which pools today" actions={headerActions}>
        {/* Date picker */}
        <div className="flex flex-wrap items-center gap-2 sm:gap-3 mb-6">
          <button onClick={handlePrevDay}
            className="rounded-lg flex items-center justify-center text-sm cursor-pointer hover:bg-gray-200 transition-colors shrink-0"
            style={{ width: 40, height: 40, border: '1px solid #E8E8E4', backgroundColor: '#FFFFFF', color: '#3A3B40' }}>{'<'}</button>
          <DatePicker
            value={selectedDate}
            onChange={(d) => {
              if (d) setSelectedDate(d)
            }}
            displayText={dateStr}
            className="p-0 w-auto justify-center"
            triggerClassName="h-10 px-3 sm:px-4 text-xs sm:text-sm font-medium text-[#16171A] border-[#E8E8E4] bg-white rounded-lg hover:bg-gray-50 shadow-none cursor-pointer min-w-[160px] sm:min-w-[200px] justify-center"
          />
          <button onClick={handleNextDay}
            className="rounded-lg flex items-center justify-center text-sm cursor-pointer hover:bg-gray-200 transition-colors shrink-0"
            style={{ width: 40, height: 40, border: '1px solid #E8E8E4', backgroundColor: '#FFFFFF', color: '#3A3B40' }}>{'>'}</button>
          {!isToday && (
            <button onClick={handleToday}
              className="text-sm font-medium px-3 rounded-lg cursor-pointer hover:bg-blue-100 transition-colors shrink-0"
              style={{ height: 40, backgroundColor: '#EEF4FD', color: '#1668D6', border: '1px solid #D0E3F9' }}>Today</button>
          )}
        </div>

        {/* Unassigned queue */}
        <div className="rounded-xl mb-6 overflow-hidden" style={{ border: '1px solid #E8E8E4', backgroundColor: '#FDF6EA' }}>
          <div className="px-4 sm:px-5 py-3 sm:py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3" style={{ borderBottom: '1px solid #E8E8E4' }}>
            <div className="flex items-center gap-2">
              <div className="rounded-full" style={{ width: 8, height: 8, backgroundColor: '#C77A0A', flexShrink: 0 }} />
              <span className="text-sm font-semibold" style={{ color: '#C77A0A' }}>{queueJobs.length} jobs not yet assigned</span>
            </div>
            <div className="flex items-center gap-2 self-start sm:self-auto">
              <button className="text-xs font-medium px-3 rounded-lg cursor-pointer hover:bg-gray-100 transition-colors"
                style={{ height: 30, backgroundColor: '#FFFFFF', color: '#3A3B40', border: '1px solid #E8E8E4' }}>
                Auto-assign all
              </button>
              <button onClick={() => setShowNewJob(true)}
                className="text-xs font-medium px-3 rounded-lg cursor-pointer hover:bg-blue-50 transition-colors"
                style={{ height: 30, backgroundColor: '#FFFFFF', color: '#1668D6', border: '1px solid #D0E3F9' }}>
                + New job
              </button>
            </div>
          </div>
          <div style={{ backgroundColor: '#FFFFFF' }}>
            {queueJobs.map((job, i) => (
              <div key={i} className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 px-4 sm:px-5 py-3 sm:py-0 sm:h-[52px]"
                style={{ borderBottom: i < queueJobs.length - 1 ? '1px solid #E8E8E4' : 'none' }}>
                <div className="min-w-0">
                  <span className="text-sm font-medium" style={{ color: '#16171A' }}>{job.title}</span>
                  <span className="text-xs sm:text-sm block sm:inline sm:ml-2" style={{ color: '#9A9CA3' }}>{job.address}</span>
                </div>
                <button onClick={() => onAssign(job.title, job.address)}
                  className="text-xs font-medium px-3 rounded-lg cursor-pointer hover:bg-blue-100 transition-colors self-start sm:self-auto shrink-0"
                  style={{ height: 32, backgroundColor: '#EEF4FD', color: '#1668D6', border: '1px solid #D0E3F9' }}>Assign</button>
              </div>
            ))}
          </div>
        </div>

        {/* Technician schedules */}
        <div className="space-y-6">
          {techSchedules
            .map((tech) => {
              const q = search.toLowerCase();
              if (!q) return tech;
              const matchesTech = tech.name.toLowerCase().includes(q) || tech.area.toLowerCase().includes(q);
              const matchingVisits = tech.visits.filter(
                (v) => v.customer.toLowerCase().includes(q) || v.pool.toLowerCase().includes(q) || matchesTech
              );
              return { ...tech, visits: matchingVisits };
            })
            .filter((tech) => !search || tech.visits.length > 0)
            .map((tech) => (
              <div key={tech.name} className="rounded-xl overflow-hidden"
                style={{ border: '1px solid #E8E8E4', backgroundColor: '#FFFFFF', boxShadow: '0 1px 4px rgba(0,0,0,0.04)' }}>
                <div className="flex items-center justify-between px-5 py-4"
                  style={{ borderBottom: '1px solid #E8E8E4', backgroundColor: '#FBFBFA' }}>
                  <div>
                    <span className="font-semibold text-sm" style={{ color: '#16171A' }}>{tech.name}</span>
                    <span className="text-sm ml-2" style={{ color: '#9A9CA3' }}>· {tech.area}</span>
                  </div>
                  <span className="text-sm tabular font-medium" style={{ color: '#6B6D75' }}>{tech.done} of {tech.total} done</span>
                </div>
                <div className="[&_tr:nth-child(even)]:bg-[#FAFAF9] [&_tr:nth-child(odd)]:bg-[#FFFFFF]">
                  <ReusableTable
                    columns={getColumns(tech.name)}
                    data={tech.visits}
                    hideHeader={true}
                    onRowClick={(row) => setDetailVisit({ visit: row, techName: tech.name })}
                  />
                </div>
              </div>
            ))}
        </div>
      </PageWraper>

      {/* Detail panel */}
      {detailVisit && (
        <ScheduleDetailPanel
          visit={detailVisit.visit}
          techName={detailVisit.techName}
          onClose={() => setDetailVisit(null)}
          onOpenReport={() => {
            const id = detailVisit.visit.id
            setDetailVisit(null)
            navigate(`/admin/schedule/${id}`)
          }}
          onAssign={onAssign}
          onChangeTime={() => {
            setChangeTimeJob(detailVisit)
          }}
          onCancelVisit={() => {
            setCancelVisitJob(detailVisit)
          }}
        />
      )}

      {showNewJob && (
        <NewJobModal
          onClose={() => setShowNewJob(false)}
          onDone={(title, address) => {
            setQueueJobs((prev) => [...prev, { title, address }])
            setShowNewJob(false)
          }}
        />
      )}

      {assignJob && (
        <AssignJobModal
          open={!!assignJob}
          jobTitle={assignJob.title}
          jobAddress={assignJob.address}
          onClose={() => {
            setAssignJob(null)
            setQueueJobs((prev) => prev.filter(j => j.title !== assignJob.title))
          }}
        />
      )}

      {changeTimeJob && (
        <ChangeVisitTimeModal
          open={!!changeTimeJob}
          visit={changeTimeJob.visit}
          techName={changeTimeJob.techName}
          onClose={() => setChangeTimeJob(null)}
        />
      )}

      {cancelVisitJob && (
        <CancelVisitModal
          open={!!cancelVisitJob}
          visit={cancelVisitJob.visit}
          techName={cancelVisitJob.techName}
          onClose={() => setCancelVisitJob(null)}
        />
      )}
    </>
  )
}

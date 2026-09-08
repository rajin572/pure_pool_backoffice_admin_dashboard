import React, { useState } from 'react'
import PageWraper from '@/Components/ui/CustomUi/PageWraper'
import ReuseTabs, { ReuseTabOption } from '@/Components/ui/CustomUi/ReuseTabs'
import ReuseSearchInput from '@/Components/ui/CustomUi/ReuseForm/ReuseSearchInput'
import StatusBadge, { Status } from '@/Components/Shared/StatusBadge'
import ReusableTable, { Column } from '@/Components/ui/CustomUi/ReuseableTable'
import AssignJobModal from '@/Components/Schedule/AssignJobModal'
import RequestDetail from '@/Components/Requests/RequestDetail'
import ReuseableSheet from '@/Components/ui/CustomUi/ReuseableSheet'
import SpinLoader from '@/Components/ui/CustomUi/SpinLoader'
import { Eye } from 'lucide-react'

// Dummy Data matching Overview
const dummyRequests = [
  { id: 1, customer: 'Miramar Hotel', pool: 'Main Pool', type: 'Equipment broken', urgency: 'high', age: '2 days', status: 'New' },
  { id: 2, customer: 'Ana Torres', pool: 'Family Pool', type: 'Water problem', urgency: 'normal', age: '4 hours', status: 'New' },
  { id: 3, customer: 'Villa Sol', pool: 'Garden Pool', type: 'Cleaning', urgency: 'normal', age: '1 day', status: 'New' },
  { id: 4, customer: 'José Ramírez', pool: 'Terrace Pool', type: 'General question', urgency: 'low', age: '3 hours', status: 'New' },
  { id: 5, customer: 'Residencial Las Acacias', pool: 'Community Pool', type: 'Emergency', urgency: 'emergency', age: '22 min', status: 'New' },
  { id: 6, customer: 'Club Náutico', pool: 'Training Pool', type: 'Equipment broken', urgency: 'high', age: '5 hours', status: 'Assigned' },
  { id: 7, customer: 'Pedro Sánchez', pool: 'Rooftop Pool', type: 'Water problem', urgency: 'normal', age: '2 hours', status: 'Assigned' },
  { id: 8, customer: 'Hotel Castellana', pool: 'Spa Pool', type: 'Cleaning', urgency: 'normal', age: '1 day', status: 'In progress' },
  { id: 9, customer: 'Isabel Castro', pool: 'Villa Sol Pool', type: 'Equipment broken', urgency: 'high', age: '3 days', status: 'Done' },
]

function parseAgeDays(age: string): number {
  const m = age.match(/(\d+)\s*(min|hour|day|week)/)
  if (!m) return 0
  const n = parseInt(m[1])
  const u = m[2]
  if (u === 'min' || u === 'hour') return 0
  if (u === 'day') return n
  if (u === 'week') return n * 7
  return 0
}

function ageColor(age: string) {
  const d = parseAgeDays(age)
  if (d >= 14) return '#D6493C'
  if (d >= 7) return '#C77A0A'
  return '#9A9CA3'
}

type RequestType = typeof dummyRequests[0]

interface RequestsPageProps {
  // We can pass onAssign if we want, or just mock it since it's a page component
}

import { useGetRequestsQuery } from '@/redux/features/requests/requestsApi'

export default function RequestsPage(_props: RequestsPageProps) {
  // const { data, isFetching } = useGetRequestsQuery();
  // const requestsData = data?.data ?? dummyRequests;
  const isFetching = false;
  const requestsData = dummyRequests;

  const [tab, setTab] = useState('New')
  const [search, setSearch] = useState('')
  const [viewing, setViewing] = useState<RequestType | null>(null)
  const [assignJob, setAssignJob] = useState<{ title: string; address: string } | null>(null);

  const tabLabels = ['New', 'Assigned', 'In progress', 'Done']

  const handleAssign = (title: string, address: string) => {
    setAssignJob({ title, address });
  }

  const filtered = requestsData
    .filter((r) => r.status === tab)
    .filter((r) => search === '' || r.customer.toLowerCase().includes(search.toLowerCase()) || r.type.toLowerCase().includes(search.toLowerCase()))

  const tabsOptions: ReuseTabOption[] = tabLabels.map((label) => ({
    label,
    value: label,
    badge: requestsData.filter((r) => r.status === label).length
  }))

  const columns: Column<RequestType>[] = [
    {
      header: 'Customer',
      accessorKey: 'customer',
      render: (val, row) => (
        <div style={{
          borderLeft: row.urgency === 'emergency' ? '3px solid #D6493C' : row.urgency === 'high' ? '3px solid #C77A0A' : '3px solid transparent',
          paddingLeft: '1rem',
          color: '#16171A',
          fontWeight: 500
        }}>
          {val}
        </div>
      )
    },
    {
      header: 'Pool',
      accessorKey: 'pool',
      render: (val) => <span style={{ color: '#6B6D75' }}>{val}</span>
    },
    {
      header: 'What they need',
      accessorKey: 'type',
      render: (val) => <span style={{ color: '#3A3B40' }}>{val}</span>
    },
    {
      header: 'Urgency',
      accessorKey: 'urgency',
      render: (val) => {
        if (val === 'emergency') return <StatusBadge label="Emergency" status="red" />
        if (val === 'high') return <StatusBadge label="Urgent" status="amber" />
        if (val === 'normal') return <StatusBadge label="Normal" status="grey" />
        if (val === 'low') return <StatusBadge label="Low" status="grey" />
        return null
      }
    },
    {
      header: 'When they asked',
      accessorKey: 'age',
      render: (val) => (
        <span className="tabular" style={{ color: ageColor(val as string) }}>{val} ago</span>
      )
    },
    {
      header: 'Status',
      accessorKey: 'status',
      render: (val) => (
        <StatusBadge label={val as string} status={val === 'Done' ? 'green' : val === 'In progress' ? 'blue' : 'grey'} />
      )
    },
    {
      header: '',
      accessorKey: 'id',
      render: (_, row) => (
        <div className="flex items-center gap-2 justify-end" onClick={(e) => e.stopPropagation()}>
          {row.status === 'New' && (
            <button
              onClick={() => handleAssign(row.type + ' — ' + row.customer, row.pool + ', Madrid')}
              className="text-xs font-medium px-3 rounded-lg cursor-pointer hover:bg-blue-100 transition-colors"
              style={{ height: 32, backgroundColor: '#EEF4FD', color: '#1668D6', border: '1px solid #D0E3F9' }}
            >
              Assign
            </button>
          )}
          <button 
            className="flex items-center justify-center rounded-lg cursor-pointer hover:bg-gray-200 transition-colors" 
            style={{ width: 32, height: 32, backgroundColor: '#F4F4F2', color: '#3A3B40' }}
            onClick={() => setViewing(row)}
          >
            <Eye size={16} />
          </button>
        </div>
      )
    }
  ]

  return (
    <>
      <PageWraper title="Requests" description="Things customers have asked for">
        {isFetching ? (
          <div className="py-20 flex justify-center"><SpinLoader /></div>
        ) : (
          <div className="flex flex-col gap-6">
            <ReuseTabs
              options={tabsOptions}
              value={tab}
              onChange={setTab}
            />
            
            <div className="max-w-md">
              <ReuseSearchInput
                placeholder="Search requests..."
                setSearch={setSearch}
                setPage={() => {}}
              />
            </div>

            <div className="bg-white rounded-xl border border-[#E8E8E4]">
              <ReusableTable
                data={filtered}
                columns={columns}
                onRowClick={(row) => setViewing(row)}
              />
            </div>
          </div>
        )}
      </PageWraper>

      <ReuseableSheet 
        open={viewing !== null} 
        onOpenChange={(val) => !val && setViewing(null)} 
        title=""
        width="w-[500px]"
      >
        {viewing && (
          <div className="-mt-10">
            <RequestDetail request={viewing} onBack={() => setViewing(null)} onAssign={handleAssign} />
          </div>
        )}
      </ReuseableSheet>

      {assignJob && (
        <AssignJobModal
          open={!!assignJob}
          jobTitle={assignJob.title}
          jobAddress={assignJob.address}
          onClose={() => setAssignJob(null)}
        />
      )}
    </>
  )
}

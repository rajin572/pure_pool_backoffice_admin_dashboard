import { useParams, useNavigate } from 'react-router-dom'
import { techSchedules } from '@/Components/Schedule/ScheduleData'
import InlineReportView from '@/Components/Schedule/InlineReportView'
import Container from '@/Components/ui/CustomUi/Container'

export default function ScheduleDetailView() {
  const { id } = useParams()
  const navigate = useNavigate()

  // Find visit across all technician schedules
  let foundVisit: { visit: typeof techSchedules[0]['visits'][0]; techName: string } | null = null
  for (const tech of techSchedules) {
    const visit = tech.visits.find((v) => String(v.id) === String(id))
    if (visit) {
      foundVisit = { visit, techName: tech.name }
      break
    }
  }

  if (!foundVisit) {
    return (
      <Container className="py-10">
        <div className="text-center py-20 text-gray-400">Visit not found.</div>
      </Container>
    )
  }

  return (
    <Container className="py-10">
      <InlineReportView
        visit={foundVisit.visit}
        techName={foundVisit.techName}
        onBack={() => navigate('/admin/schedule')}
      />
    </Container>
  )
}

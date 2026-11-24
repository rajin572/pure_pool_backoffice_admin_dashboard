import { useParams, useNavigate } from 'react-router-dom';
import Container from '@/Components/ui/CustomUi/Container';
import EmergencyDetail from '@/Components/Emergency/EmergencyDetail';
import SpinLoader from '@/Components/ui/CustomUi/SpinLoader';
import { useGetIncidentByIdQuery } from '@/redux/features/emergency/emergencyApi';

export default function ProblemDetailView() {
  const { id } = useParams();
  const navigate = useNavigate();

  const { data, isFetching, error } = useGetIncidentByIdQuery(id as string, { skip: !id, refetchOnMountOrArgChange: true });
  const incident = data?.data;

  if (isFetching) {
    return (
      <Container>
        <div className="flex justify-center items-center h-[50vh]">
          <SpinLoader />
        </div>
      </Container>
    );
  }

  if (error || !incident) {
    return (
      <Container>
        <div className="py-10 text-center">
          <p className="text-secondbase-color">{error ? 'Could not load this incident.' : 'Incident not found.'}</p>
          <button onClick={() => navigate(-1)} className="mt-4 text-blue-600 hover:underline cursor-pointer">Go back</button>
        </div>
      </Container>
    );
  }

  return (
    <Container className="py-10">
      <EmergencyDetail incident={incident} onBack={() => navigate('/admin/emergency')} />
    </Container>
  );
}

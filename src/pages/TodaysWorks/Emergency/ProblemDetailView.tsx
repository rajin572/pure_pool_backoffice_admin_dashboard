import { useParams, useNavigate } from 'react-router-dom';
import Container from '@/Components/ui/CustomUi/Container';
import EmergencyDetail from '@/Components/Emergency/EmergencyDetail';
// TODO: wire to useGetProblemByIdQuery once the endpoint exists.
// import { useGetProblemByIdQuery } from '@/redux/features/emergency/emergencyApi';
import SpinLoader from '@/Components/ui/CustomUi/SpinLoader';
import { Problem } from './EmergencyPage';

// Dummy fallback for when the API isn't ready
const DUMMY_PROBLEMS: Problem[] = [
  { id: 1, severity: 'Emergency', description: 'Water leak — pipe burst near pump room', pool: 'Los Olivos Pool', customer: 'Residencial Los Olivos', reporter: 'Carlos Martínez', age: '22 min', status: 'Emergencies' },
  { id: 2, severity: 'High', description: 'Pump bearing failure — will seize within weeks', pool: 'Main Pool', customer: 'Miramar Hotel', reporter: 'Carlos Martínez', age: '2 days', status: 'Open' },
  { id: 3, severity: 'Medium', description: 'Persistent green water despite chemical treatment', pool: 'Family Pool', customer: 'Ana Torres', reporter: 'Javier Ruiz', age: '4 days', status: 'Open' },
  { id: 4, severity: 'Medium', description: 'Heater not reaching target temperature', pool: 'Spa Pool', customer: 'Hotel Castellana', reporter: 'Elena Torres', age: '6 hours', status: 'Open' },
  { id: 5, severity: 'Low', description: 'Cracked tile on pool edge — not urgent', pool: 'Terrace Pool', customer: 'Pedro Sánchez', reporter: 'David Navarro', age: '1 week', status: 'Open' },
  { id: 6, severity: 'High', description: 'Chemical dosing system not working', pool: 'Community Pool', customer: 'Club Deportivo Sur', reporter: 'Javier Ruiz', age: '3 hours', status: 'Being handled' },
  { id: 7, severity: 'Medium', description: 'Loose ladder railing on pool steps', pool: 'Garden Pool', customer: 'Carmen Ruiz', reporter: 'Carlos Martínez', age: '5 days', status: 'Sorted' },
];

export default function ProblemDetailView() {
  const { id } = useParams();
  const navigate = useNavigate();

  // const { data, isFetching } = useGetProblemByIdQuery(id as string);
  const isFetching = false;
  const data = null;

  const problem = data || DUMMY_PROBLEMS.find((p) => p.id.toString() === id);

  if (isFetching) {
    return (
      <Container>
        <div className="flex justify-center items-center h-[50vh]">
          <SpinLoader />
        </div>
      </Container>
    );
  }

  if (!problem) {
    return (
      <Container>
        <div className="py-10 text-center">
          <p className="text-secondbase-color">Problem not found.</p>
          <button onClick={() => navigate(-1)} className="mt-4 text-blue-600 hover:underline cursor-pointer">Go back</button>
        </div>
      </Container>
    );
  }

  return (
    <>
      {/* Global Alert Banner */}
      <div className="bg-[#D6493C] text-white px-8 py-3 flex items-center justify-between">
        <div className="flex items-center gap-3">
            <div className="w-5 h-5 rounded-full bg-white/20 flex items-center justify-center text-xs font-bold">!</div>
            <span className="font-medium text-sm">Emergency at Los Olivos Pool — reported 22 minutes ago</span>
        </div>
        <button className="bg-white/20 hover:bg-white/30 transition-colors px-4 py-1.5 rounded-md text-sm font-medium cursor-pointer">
          View
        </button>
      </div>
      
      <Container className="p-10">
        <EmergencyDetail
          problem={problem}
          onBack={() => navigate('/admin/emergency')}
        />
      </Container>
    </>
  );
}

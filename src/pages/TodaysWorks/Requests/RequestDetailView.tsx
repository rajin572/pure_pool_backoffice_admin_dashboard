import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { IRequestData } from '@/types/requests.type';
import { getRequestById, updateRequestInStore } from '@/Components/Requests/data';
import RequestDetail from '@/Components/Requests/RequestDetail';
import AssignJobModal from '@/Components/Schedule/AssignJobModal';
import EmergencyBanner from '@/Components/ui/CustomUi/EmergencyBanner';
import SpinLoader from '@/Components/ui/CustomUi/SpinLoader';

// TODO: wire to useGetRequestByIdQuery once the endpoint exists.
// import { useGetRequestByIdQuery } from '@/redux/features/requests/requestsApi';

export default function RequestDetailView() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();

  // TODO: wire to useGetRequestByIdQuery once the endpoint exists.
  // const { data, isFetching } = useGetRequestByIdQuery(id as string, { skip: !id });
  const isFetching = false;

  const [request, setRequest] = useState<IRequestData | null>(null);
  const [assignJob, setAssignJob] = useState<{
    request: IRequestData;
    title: string;
    address: string;
  } | null>(null);

  useEffect(() => {
    if (id) {
      const found = getRequestById(id);
      setRequest(found ? { ...found } : null);
    }
  }, [id]);

  if (isFetching) {
    return (
      <div className="flex justify-center items-center py-20 min-h-[50vh]">
        <SpinLoader />
      </div>
    );
  }

  if (!request) {
    return (
      <>
        <EmergencyBanner viewHref="/admin/emergency" />
        <div className="p-10 text-center py-20">
          <p className="text-[#6B6D75] text-base mb-4">Request not found.</p>
          <button
            onClick={() => navigate('/admin/requests')}
            className="text-[#1668D6] font-medium hover:underline cursor-pointer"
          >
            ← Back to requests
          </button>
        </div>
      </>
    );
  }

  const handleOpenAssign = (req: IRequestData) => {
    setAssignJob({
      request: req,
      title: `${req.type} — ${req.customer}`,
      address: `${req.pool}, Madrid`,
    });
  };

  const handleAssignSuccess = () => {
    if (!assignJob) return;
    const updated = updateRequestInStore(assignJob.request.id, {
      status: 'Assigned',
      technician: 'Carlos Martínez',
      technicianAvatar: 'CM',
      scheduledFor: 'Today, 14:00',
      assignedBy: 'Laura García',
      assignedTimeAgo: 'Just now',
    });
    if (updated) {
      setRequest({ ...updated });
    }
    setAssignJob(null);
  };

  const handleReassign = (requestId: number | string, newTech: string) => {
    const avatar = newTech
      .split(' ')
      .map((n) => n[0])
      .join('');
    const updated = updateRequestInStore(requestId, {
      technician: newTech,
      technicianAvatar: avatar,
    });
    if (updated) {
      setRequest({ ...updated });
    }
  };

  const handleCancelAssignment = (requestId: number | string) => {
    const updated = updateRequestInStore(requestId, {
      status: 'New',
      technician: undefined,
      technicianAvatar: undefined,
    });
    if (updated) {
      setRequest({ ...updated });
    }
  };

  return (
    <>
      {/* Top Emergency Notification Banner */}
      <EmergencyBanner viewHref="/admin/emergency" />

      {/* Request Detail Content */}
      <div className="p-10">
        <RequestDetail
          request={request}
          onBack={() => navigate('/admin/requests')}
          onAssign={handleOpenAssign}
          onReassign={handleReassign}
          onCancelAssignment={handleCancelAssignment}
        />
      </div>

      {/* Assign Job Modal */}
      {assignJob && (
        <AssignJobModal
          open={!!assignJob}
          jobTitle={assignJob.title}
          jobAddress={assignJob.address}
          onClose={() => {
            handleAssignSuccess();
            setAssignJob(null);
          }}
        />
      )}
    </>
  );
}


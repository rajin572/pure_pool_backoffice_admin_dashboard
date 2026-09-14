import { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { IRequestData } from '@/types/requests.type';
import { getRequestById, DUMMY_REQUESTS } from '@/Components/Requests/data';
import RequestDetail from '@/Components/Requests/RequestDetail';
import AssignJobModal from '@/Components/Schedule/AssignJobModal';
import EmergencyBanner from '@/Components/ui/CustomUi/EmergencyBanner';
import SpinLoader from '@/Components/ui/CustomUi/SpinLoader';

// TODO: wire to RTK Query hooks once the endpoints exist:
/*
import {
  useGetRequestByIdQuery,
  useUpdateRequestMutation,
  useDeleteRequestMutation,
} from '@/redux/features/requests/requestsApi';
import tryCatchWrapper from '@/utils/tryCatchWrapper';
*/

export default function RequestDetailView() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();

  // TODO: wire to RTK Query hooks once the endpoints exist:
  /*
  const { data, isFetching } = useGetRequestByIdQuery(id as string, { skip: !id, refetchOnMountOrArgChange: true });
  const [updateRequest] = useUpdateRequestMutation();
  const [deleteRequest] = useDeleteRequestMutation();
  const request = data;
  */

  const isFetching = false;
  const request = (id ? getRequestById(id) : null) || DUMMY_REQUESTS[0];
  const [assignJob, setAssignJob] = useState<{
    request: IRequestData;
    title: string;
    address: string;
  } | null>(null);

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

  const handleAssignSuccess = async () => {
    // TODO: wire to useUpdateRequestMutation once the endpoint exists:
    /*
    if (assignJob) {
      await tryCatchWrapper(
        updateRequest,
        {
          id: String(assignJob.request.id),
          data: {
            status: 'Assigned',
          },
        },
        { toastLoadingMessage: 'Assigning request...', toastSuccessMessage: 'Job assigned successfully' }
      );
    }
    */
    setAssignJob(null);
  };

  const handleReassign = async (_requestId: number | string, _newTech: string) => {
    // TODO: wire to useUpdateRequestMutation once the endpoint exists:
    /*
    await tryCatchWrapper(
      updateRequest,
      {
        id: String(_requestId),
        data: { technician: _newTech },
      },
      { toastLoadingMessage: 'Reassigning technician...', toastSuccessMessage: 'Technician reassigned' }
    );
    */
  };

  const handleCancelAssignment = async (_requestId: number | string) => {
    // TODO: wire to useUpdateRequestMutation once the endpoint exists:
    /*
    await tryCatchWrapper(
      updateRequest,
      {
        id: String(_requestId),
        data: { status: 'New' },
      },
      { toastLoadingMessage: 'Cancelling assignment...', toastSuccessMessage: 'Assignment cancelled' }
    );
    */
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


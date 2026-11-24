import { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { IServiceRequestDetail } from '@/types';
import RequestDetail from '@/Components/Requests/RequestDetail';
import AssignJobModal from '@/Components/Requests/AssignJobModal';
import SpinLoader from '@/Components/ui/CustomUi/SpinLoader';
import { useGetRequestByIdQuery, useUnassignRequestMutation } from '@/redux/features/requests/requestsApi';
import tryCatchWrapper from '@/utils/tryCatchWrapper';

export default function RequestDetailView() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();

  const { data, isFetching, error } = useGetRequestByIdQuery(id as string, { skip: !id, refetchOnMountOrArgChange: true });
  const request = data?.data;
  const [unassignRequest, { isLoading: isReassigning }] = useUnassignRequestMutation();

  const [assignJob, setAssignJob] = useState<IServiceRequestDetail | null>(null);

  if (isFetching) {
    return (
      <div className="flex justify-center items-center py-20 min-h-[50vh]">
        <SpinLoader />
      </div>
    );
  }

  if (error || !request) {
    return (
      <div className="p-10 text-center py-20">
        <p className="text-[#6B6D75] text-base mb-4">
          {error ? 'Could not load this request.' : 'Request not found.'}
        </p>
        <button
          onClick={() => navigate('/admin/requests')}
          className="text-[#1668D6] font-medium hover:underline cursor-pointer"
        >
          ← Back to requests
        </button>
      </div>
    );
  }

  const handleReassign = async (req: IServiceRequestDetail) => {
    const res = await tryCatchWrapper(
      unassignRequest,
      { params: { id: req._id }, body: {} },
      { toastLoadingMessage: 'Freeing up this job...', toastSuccessMessage: 'Now pick a new technician' },
    );
    if (res?.success) setAssignJob(req);
  };

  return (
    <>
      <div className="p-10">
        <RequestDetail
          request={request}
          onBack={() => navigate('/admin/requests')}
          onAssign={setAssignJob}
          onReassign={handleReassign}
        />
      </div>

      {assignJob && (
        <AssignJobModal
          open={!!assignJob}
          request={assignJob}
          onClose={() => setAssignJob(null)}
        />
      )}

      {isReassigning && (
        <div className="fixed inset-0 bg-black/10 flex items-center justify-center z-50">
          <SpinLoader />
        </div>
      )}
    </>
  );
}

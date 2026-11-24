import { useParams, useNavigate } from 'react-router-dom';
import { useGetSignupByIdQuery, useReviewSignupMutation } from '@/redux/features/signups/signupsApi';
import tryCatchWrapper from '@/utils/tryCatchWrapper';
import AccountCard from '@/Components/Signups/AccountCard';
import PoolDetailsCard from '@/Components/Signups/PoolDetailsCard';
import SpinLoader from '@/Components/ui/CustomUi/SpinLoader';

export default function SignupDetailView() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();

  const { data, isFetching, isError, error } = useGetSignupByIdQuery(id as string, {
    skip: !id,
    refetchOnMountOrArgChange: true,
  });
  const [reviewSignup, { isLoading: isReviewing }] = useReviewSignupMutation();
  const signup = data?.data;

  if (isFetching) {
    return (
      <div className="flex justify-center items-center py-20 min-h-[50vh]">
        <SpinLoader />
      </div>
    );
  }

  if (isError || !signup) {
    return (
      <>
        <div className="p-10 text-center py-20">
          <p className="text-[#6B6D75] text-base mb-4">
            {(error as { data?: { error?: { message?: string } } })?.data?.error?.message ||
              'Sign-up not found.'}
          </p>
          <button
            onClick={() => navigate('/admin/signups')}
            className="text-[#1668D6] font-medium hover:underline cursor-pointer"
          >
            ← Back to sign-ups
          </button>
        </div>
      </>
    );
  }

  const handleApprove = async () => {
    const res = await tryCatchWrapper(
      reviewSignup,
      { params: { id: signup._id }, body: { approve: true } },
      { toastLoadingMessage: 'Approving sign-up...', toastSuccessMessage: 'Sign-up approved successfully' }
    );
    if (res?.success) navigate('/admin/signups');
  };

  const handleTurnDown = async (reason: string) => {
    const res = await tryCatchWrapper(
      reviewSignup,
      { params: { id: signup._id }, body: { approve: false, reason } },
      { toastLoadingMessage: 'Turning down sign-up...', toastSuccessMessage: 'Sign-up turned down' }
    );
    if (res?.success) navigate('/admin/signups');
  };

  const pool = signup.pools[0];

  return (
    <>

      <div className="p-4 sm:p-6 lg:p-10 space-y-6">
        <div className="flex items-center gap-2 text-sm">
          <button
            type="button"
            onClick={() => navigate('/admin/signups')}
            className="font-medium text-[#1668D6] hover:underline cursor-pointer flex items-center gap-1 transition-colors"
          >
            ← Sign-ups
          </button>
        </div>

        <div>
          <h2 className="text-2xl font-bold text-[#16171A]">{signup.customer?.name || '—'}</h2>
          <div className="text-sm text-[#6B6D75] mt-1">
            {pool ? `${pool.poolType || 'Pool'} · ${pool.propertyId?.address || 'Address not set'}` : 'No pool recorded yet'}
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-[1fr_1.35fr] gap-6 items-start">
          <AccountCard
            signup={signup}
            isSubmitting={isReviewing}
            onApprove={handleApprove}
            onTurnDown={handleTurnDown}
          />

          {pool ? (
            <PoolDetailsCard pool={pool} />
          ) : (
            <div className="bg-white rounded-2xl border border-[#E8E8E4] p-6 text-sm text-[#6B6D75]">
              The customer has not submitted any pool details yet.
            </div>
          )}
        </div>
      </div>
    </>
  );
}

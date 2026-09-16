import { useParams, useNavigate } from 'react-router-dom';
import { IPoolDetails } from '@/types';
import { getSignupById, INITIAL_SIGNUPS } from '@/Components/Signups/data';
import AccountCard from '@/Components/Signups/AccountCard';
import PoolDetailsCard from '@/Components/Signups/PoolDetailsCard';
import EmergencyBanner from '@/Components/ui/CustomUi/EmergencyBanner';
import SpinLoader from '@/Components/ui/CustomUi/SpinLoader';

// TODO: wire to RTK Query hooks once the endpoints exist:
/*
import {
  useGetSignupByIdQuery,
  useApproveSignupMutation,
  useTurndownSignupMutation,
  useUpdateSignupPoolDetailsMutation,
  useUpdateSignupAccountMutation,
  useDeleteSignupMutation,
} from '@/redux/features/signups/signupsApi';
import tryCatchWrapper from '@/utils/tryCatchWrapper';
*/

export default function SignupDetailView() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();

  // TODO: wire to RTK Query hooks once the endpoints exist:
  /*
  const { data, isFetching } = useGetSignupByIdQuery(id as string, { skip: !id, refetchOnMountOrArgChange: true });
  const [approveSignup] = useApproveSignupMutation();
  const [turndownSignup] = useTurndownSignupMutation();
  const [updatePoolDetails] = useUpdateSignupPoolDetailsMutation();
  const [updateAccount] = useUpdateSignupAccountMutation();
  const [deleteSignup] = useDeleteSignupMutation();
  const signup = data?.data;
  */

  const isFetching = false;
  const signup = (id ? getSignupById(id) : null) || INITIAL_SIGNUPS[0];

  if (isFetching) {
    return (
      <div className="flex justify-center items-center py-20 min-h-[50vh]">
        <SpinLoader />
      </div>
    );
  }

  if (!signup) {
    return (
      <>
        <EmergencyBanner viewHref="/admin/emergency" />
        <div className="p-10 text-center py-20">
          <p className="text-[#6B6D75] text-base mb-4">Sign-up not found.</p>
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
    // TODO: wire to useApproveSignupMutation once the endpoint exists:
    /*
    await tryCatchWrapper(
      approveSignup,
      { body: { id: signup.id } },
      { toastLoadingMessage: 'Approving sign-up...', toastSuccessMessage: 'Sign-up approved successfully' }
    );
    */
  };

  const handleTurnDown = async (_reason: string) => {
    // TODO: wire to useTurndownSignupMutation once the endpoint exists:
    /*
    await tryCatchWrapper(
      turndownSignup,
      { body: { id: signup.id, reason: _reason } },
      { toastLoadingMessage: 'Turning down sign-up...', toastSuccessMessage: 'Sign-up turned down' }
    );
    */
  };

  const handleUpdatePool = async (_updatedPool: Partial<IPoolDetails>) => {
    // TODO: wire to useUpdateSignupPoolDetailsMutation once the endpoint exists:
    /*
    await tryCatchWrapper(
      updatePoolDetails,
      { body: { id: signup.id, pool: _updatedPool } },
      { toastLoadingMessage: 'Saving pool details...', toastSuccessMessage: 'Pool details updated successfully' }
    );
    */
  };

  // TODO: wire to useUpdateSignupAccountMutation once the endpoint exists:
  /*
  const handleUpdateAccount = async (_updatedAccount: Partial<ISignup>) => {
    await tryCatchWrapper(
      updateAccount,
      { body: { id: signup.id, data: _updatedAccount } },
      { toastLoadingMessage: 'Updating account...', toastSuccessMessage: 'Account updated successfully' }
    );
  };
  */

  // TODO: wire to useDeleteSignupMutation once the endpoint exists:
  /*
  const handleDelete = async () => {
    const res = await tryCatchWrapper(
      deleteSignup,
      signup.id,
      { toastLoadingMessage: 'Deleting sign-up...', toastSuccessMessage: 'Sign-up deleted' }
    );
    if (res?.success) {
      navigate('/admin/signups');
    }
  };
  */

  return (
    <>
      {/* Top Emergency Notification Banner */}
      <EmergencyBanner viewHref="/admin/emergency" />

      {/* Main Container */}
      <div className="p-4 sm:p-6 lg:p-10 space-y-6">
        {/* Breadcrumb Navigation */}
        <div className="flex items-center gap-2 text-sm">
          <button
            type="button"
            onClick={() => navigate('/admin/signups')}
            className="font-medium text-[#1668D6] hover:underline cursor-pointer flex items-center gap-1 transition-colors"
          >
            ← Sign-ups
          </button>
        </div>

        {/* Header Title & Subtitle */}
        <div>
          <h2 className="text-2xl font-bold text-[#16171A]">{signup.name}</h2>
          <div className="text-sm text-[#6B6D75] mt-1">
            {signup.pool.type} pool · {signup.pool.address}
          </div>
        </div>

        {/* Two-Column Layout */}
        <div className="grid grid-cols-1 lg:grid-cols-[1fr_1.35fr] gap-6 items-start">
          {/* Left Column: Account Card */}
          <AccountCard
            signup={signup}
            onApprove={handleApprove}
            onTurnDown={handleTurnDown}
          />

          {/* Right Column: Pool Details Card */}
          <PoolDetailsCard
            pool={signup.pool}
            onUpdatePool={handleUpdatePool}
          />
        </div>
      </div>
    </>
  );
}


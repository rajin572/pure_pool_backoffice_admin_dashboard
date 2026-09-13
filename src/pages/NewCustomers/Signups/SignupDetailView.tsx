import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { ISignup, IPoolDetails } from '@/types';
import { getSignupById, updateSignupInStore } from '@/Components/Signups/data';
import AccountCard from '@/Components/Signups/AccountCard';
import PoolDetailsCard from '@/Components/Signups/PoolDetailsCard';
import EmergencyBanner from '@/Components/ui/CustomUi/EmergencyBanner';
import SpinLoader from '@/Components/ui/CustomUi/SpinLoader';

// TODO: wire to useGetSignupByIdQuery once the endpoint exists.
// import { useGetSignupByIdQuery } from '@/redux/features/signups/signupsApi';

export default function SignupDetailView() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();

  // TODO: wire to useGetSignupByIdQuery once the endpoint exists.
  // const { data, isFetching } = useGetSignupByIdQuery(id as string, { skip: !id });
  const isFetching = false;

  const [signup, setSignup] = useState<ISignup | null>(null);

  useEffect(() => {
    if (id) {
      const found = getSignupById(id);
      setSignup(found ? { ...found } : null);
    }
  }, [id]);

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

  const handleApprove = () => {
    const updated = updateSignupInStore(signup.id, { status: 'Approved' });
    if (updated) {
      setSignup({ ...updated });
    }
  };

  const handleTurnDown = (reason: string) => {
    const updated = updateSignupInStore(signup.id, {
      status: 'Turned down',
      turnDownReason: reason,
    });
    if (updated) {
      setSignup({ ...updated });
    }
  };

  const handleUpdatePool = (updatedPool: Partial<IPoolDetails>) => {
    const updated = updateSignupInStore(signup.id, {
      pool: { ...signup.pool, ...updatedPool },
    });
    if (updated) {
      setSignup({ ...updated });
    }
  };

  return (
    <>
      {/* Top Emergency Notification Banner */}
      <EmergencyBanner viewHref="/admin/emergency" />

      {/* Main Container */}
      <div className="p-10 space-y-6">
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


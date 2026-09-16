import { useSearchParams, useNavigate } from 'react-router-dom';
import { ChevronLeft } from 'lucide-react';
import EmergencyBanner from '@/Components/ui/CustomUi/EmergencyBanner';
import ProfileDetailsTab from '@/Components/Profile/ProfileDetailsTab';
import ProfilePasswordTab from '@/Components/Profile/ProfilePasswordTab';

import DraggableTabsWrap from '@/Components/ui/CustomUi/DraggableTabsWrap';

type ProfileTab = 'details' | 'password';

interface TabItem {
  id: ProfileTab;
  label: string;
}

const TABS: TabItem[] = [
  { id: 'details', label: 'Details' },
  { id: 'password', label: 'Password' },
];

export default function ProfilePage() {
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const rawTab = searchParams.get('tab') as ProfileTab;
  const activeTab: ProfileTab = rawTab === 'password' ? 'password' : 'details';

  const setActiveTab = (tab: ProfileTab) => {
    setSearchParams({ tab });
  };

  const handleBack = () => {
    navigate(-1);
  };

  return (
    <div className="min-h-screen bg-[#F9FAFB]">
      {/* Operational Emergency Alert Banner */}
      <EmergencyBanner />

      <div className="p-4 sm:p-6 lg:p-8 max-w-7xl mx-auto">
        {/* Back Navigation Link */}
        <button
          type="button"
          onClick={handleBack}
          className="inline-flex items-center gap-1.5 text-sm font-medium text-[#1668D6] hover:underline cursor-pointer mb-3"
        >
          <ChevronLeft className="w-4 h-4" />
          Back
        </button>

        {/* Page Title */}
        <h1 className="text-xl sm:text-2xl font-bold text-[#101828] tracking-tight mb-6">
          My Profile
        </h1>

        {/* Tabs Bar */}
        <DraggableTabsWrap className="border-b border-[#E8E8E4] mb-6 gap-8">
          {TABS.map((tab) => {
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`relative pb-3 text-sm font-medium transition-colors whitespace-nowrap cursor-pointer shrink-0 ${isActive
                  ? 'text-[#1668D6] font-semibold after:absolute after:bottom-0 after:left-0 after:right-0 after:h-0.5 after:bg-[#1668D6]'
                  : 'text-[#6B6D75] hover:text-[#101828]'
                  }`}
              >
                {tab.label}
              </button>
            );
          })}
        </DraggableTabsWrap>

        {/* Tab Content Cards constrained to max-w-2xl matching mockups */}
        <div className="max-w-2xl">
          {activeTab === 'details' && <ProfileDetailsTab />}
          {activeTab === 'password' && <ProfilePasswordTab />}
        </div>
      </div>
    </div>
  );
}


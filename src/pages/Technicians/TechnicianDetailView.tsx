import { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import Container from '@/Components/ui/CustomUi/Container';
import SpinLoader from '@/Components/ui/CustomUi/SpinLoader';
import { Button } from '@/Components/ui/button';
import { ArrowLeft, MoreHorizontal, Phone, Mail, MessageSquare, CalendarOff, Edit2, Trash2 } from 'lucide-react';
import EditTechnicianModal from '@/Components/Technicians/EditTechnicianModal';
import MarkNotAvailableModal from '@/Components/Technicians/MarkNotAvailableModal';
import RemoveTechnicianModal from '@/Components/Technicians/RemoveTechnicianModal';
import TechnicianDetailsTab from '@/Components/Technicians/Tabs/TechnicianDetailsTab';
import TechnicianThisWeekTab from '@/Components/Technicians/Tabs/TechnicianThisWeekTab';
import TechnicianQuotesRaisedTab from '@/Components/Technicians/Tabs/TechnicianQuotesRaisedTab';
import TechnicianTodayTab from '@/Components/Technicians/Tabs/TechnicianTodayTab';
import TechnicianRecentVisitsTab from '@/Components/Technicians/Tabs/TechnicianRecentVisitsTab';
import DraggableTabsWrap from '@/Components/ui/CustomUi/DraggableTabsWrap';
import {
  useGetTechnicianByIdQuery,
  useMarkTechnicianAvailableMutation,
} from '@/redux/features/technicians/techniciansApi';
import tryCatchWrapper from '@/utils/tryCatchWrapper';

type TabType = 'Today' | 'This week' | 'Recent visits' | 'Quotes raised' | 'Details';

const initialsOf = (name: string) =>
  name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase())
    .join('') || '?';

export default function TechnicianDetailView() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState<TabType>('Details');
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [isUnavailableModalOpen, setIsUnavailableModalOpen] = useState(false);
  const [isRemoveModalOpen, setIsRemoveModalOpen] = useState(false);

  const { data, isFetching, isError, error } = useGetTechnicianByIdQuery(id as string, {
    skip: !id,
    refetchOnMountOrArgChange: true,
  });
  const [markAvailable, { isLoading: isMarkingAvailable }] = useMarkTechnicianAvailableMutation();
  const detail = data?.data;

  if (isFetching) {
    return (
      <div className="flex justify-center items-center py-20 min-h-[50vh]">
        <SpinLoader />
      </div>
    );
  }

  if (isError || !detail) {
    return (
      <div className="space-y-6">
        <Container className="py-10 text-center">
          <p className="text-[#6B6D75] text-sm mb-4">
            {(error as { data?: { error?: { message?: string } } })?.data?.error?.message || 'Technician not found.'}
          </p>
          <Button variant="ghost" onClick={() => navigate('/admin/technicians')} className="text-[#1668D6] text-xs font-medium cursor-pointer">
            ← Back to technicians
          </Button>
        </Container>
      </div>
    );
  }

  const { profile } = detail;
  const now = new Date();
  const activeLeave = profile.leaves.find((l) => new Date(l.from) <= now && now <= new Date(l.to));

  const handleMarkAsAvailable = async () => {
    await tryCatchWrapper(
      markAvailable,
      { params: { id: profile._id } },
      { toastLoadingMessage: 'Marking as available...', toastSuccessMessage: 'Technician is now available' }
    );
  };

  const tabs: TabType[] = ['Today', 'This week', 'Recent visits', 'Quotes raised', 'Details'];

  return (
    <div className="space-y-6">

      <Container className="py-6 space-y-6">
        <div className="flex items-center gap-2 text-xs text-[#6B6D75]">
          <button
            onClick={() => navigate('/admin/technicians')}
            className="hover:text-[#1668D6] transition-colors flex items-center gap-1 cursor-pointer font-medium text-[#1668D6]"
          >
            <ArrowLeft className="size-3.5" /> Technicians
          </button>
          <span>/</span>
          <span className="text-[#1A1A1E] font-medium">{profile.userId?.name}</span>
        </div>

        {activeLeave && (
          <div className="bg-[#FFF8E7] border border-[#FDE68A] rounded-xl p-4 flex items-center justify-between text-xs text-[#92400E]">
            <div className="flex items-center gap-2">
              <span className="font-medium text-[#92400E]">
                Not available {new Date(activeLeave.from).toLocaleDateString()}–{new Date(activeLeave.to).toLocaleDateString()} —{' '}
                {activeLeave.reason || activeLeave.kind}
              </span>
            </div>
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={handleMarkAsAvailable}
              disabled={isMarkingAvailable}
              className="bg-white hover:bg-[#F9FAFB] text-xs font-medium text-[#1A1A1E] border-[#E4E4E7] h-8 px-3 rounded-lg cursor-pointer"
            >
              Mark as available
            </Button>
          </div>
        )}

        <div className="bg-white rounded-2xl border border-[#EBEBEF] p-6 shadow-sm relative">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
            <div className="flex items-start gap-4">
              <div className="size-14 rounded-full bg-[#E8F1FC] text-[#1668D6] font-bold text-base flex items-center justify-center shrink-0">
                {initialsOf(profile.userId?.name || '?')}
              </div>

              <div className="space-y-1">
                <div className="flex items-center gap-2.5">
                  <h1 className="text-xl font-bold text-[#1A1A1E]">{profile.userId?.name}</h1>
                  {profile.kind === 'INSTALLER' && (
                    <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[11px] font-medium bg-[#E8F1FC] text-[#1668D6]">
                      Installer
                    </span>
                  )}
                  {activeLeave && (
                    <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[11px] font-medium bg-[#FFF4ED] text-[#B93815]">
                      Not available
                    </span>
                  )}
                </div>

                <p className="text-xs text-[#6B6D75]">
                  {profile.area || '—'} · {profile.employeeCode || '—'}
                </p>
                <p className="text-xs text-[#8E8F96]">
                  {detail.stats.withUsSince ? `With us since ${new Date(detail.stats.withUsSince).toLocaleDateString()}` : ''}
                </p>

                <div className="flex flex-wrap items-center gap-4 pt-1 text-xs">
                  {profile.userId?.phone && (
                    <a href={`tel:${profile.userId.phone}`} className="flex items-center gap-1.5 text-[#1668D6] hover:underline">
                      <Phone className="size-3.5" />
                      <span>{profile.userId.phone}</span>
                    </a>
                  )}
                  <a href={`mailto:${profile.userId?.email}`} className="flex items-center gap-1.5 text-[#6B6D75] hover:text-[#1668D6]">
                    <Mail className="size-3.5" />
                    <span>{profile.userId?.email}</span>
                  </a>
                </div>
              </div>
            </div>

            <div className="absolute top-6 right-6">
              <div className="relative">
                <button
                  type="button"
                  onClick={() => setIsMenuOpen((prev) => !prev)}
                  className="size-8 rounded-lg border border-[#E4E4E7] flex items-center justify-center text-[#6B6D75] hover:bg-[#F5F5F7] transition-colors cursor-pointer"
                  title="Options"
                >
                  <MoreHorizontal className="size-4" />
                </button>

                {isMenuOpen && (
                  <>
                    <div className="fixed inset-0 z-10" onClick={() => setIsMenuOpen(false)} />
                    <div className="absolute right-0 mt-2 w-48 bg-white border border-[#EBEBEF] rounded-xl shadow-lg z-20 py-1 text-xs">
                      <button
                        onClick={() => {
                          setIsMenuOpen(false);
                          navigate('/admin/messages');
                        }}
                        className="w-full text-left px-4 py-2 hover:bg-[#F9FAFB] text-[#1A1A1E] flex items-center gap-2 cursor-pointer"
                      >
                        <MessageSquare className="size-3.5 text-[#6B6D75]" />
                        Send a message
                      </button>

                      <button
                        onClick={() => {
                          setIsMenuOpen(false);
                          setIsUnavailableModalOpen(true);
                        }}
                        className="w-full text-left px-4 py-2 hover:bg-[#F9FAFB] text-[#1A1A1E] flex items-center gap-2 cursor-pointer"
                      >
                        <CalendarOff className="size-3.5 text-[#6B6D75]" />
                        Mark as not available
                      </button>

                      <button
                        onClick={() => {
                          setIsMenuOpen(false);
                          setIsEditModalOpen(true);
                        }}
                        className="w-full text-left px-4 py-2 hover:bg-[#F9FAFB] text-[#1A1A1E] flex items-center gap-2 cursor-pointer"
                      >
                        <Edit2 className="size-3.5 text-[#6B6D75]" />
                        Edit details
                      </button>

                      <div className="border-t border-[#F0F0F3] my-1" />

                      <button
                        onClick={() => {
                          setIsMenuOpen(false);
                          setIsRemoveModalOpen(true);
                        }}
                        className="w-full text-left px-4 py-2 hover:bg-[#FEF3F2] text-[#DC2626] flex items-center gap-2 cursor-pointer"
                      >
                        <Trash2 className="size-3.5 text-[#DC2626]" />
                        Remove from team
                      </button>
                    </div>
                  </>
                )}
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 divide-y sm:divide-y-0 sm:divide-x divide-[#F0F0F3] border-t border-[#F0F0F3] mt-6 pt-5">
            <div className="py-2 sm:py-0 sm:pr-6">
              <p className="text-[11px] font-semibold text-[#8E8F96] uppercase tracking-wider">TODAY</p>
              <p className="text-xl font-bold text-[#1A1A1E] mt-1">
                {detail.stats.today.done} of {detail.stats.today.total} done
              </p>
            </div>

            <div className="py-2 sm:py-0 sm:px-6">
              <p className="text-[11px] font-semibold text-[#8E8F96] uppercase tracking-wider">THIS WEEK</p>
              <p className="text-xl font-bold text-[#1A1A1E] mt-1">{detail.stats.thisWeek} visits</p>
            </div>

            <div className="py-2 sm:py-0 sm:pl-6">
              <p className="text-[11px] font-semibold text-[#8E8F96] uppercase tracking-wider">ON TIME</p>
              <p className="text-xl font-bold text-[#1A1A1E] mt-1">
                {detail.stats.onTimePercent !== null ? `${detail.stats.onTimePercent}%` : '—'}
              </p>
            </div>
          </div>
        </div>

        <DraggableTabsWrap className="gap-6 border-b border-[#F0F0F2]">
          {tabs.map((tab) => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={`pb-3 text-xs font-medium transition-all relative cursor-pointer shrink-0 whitespace-nowrap ${
                activeTab === tab ? 'text-[#1668D6] font-semibold' : 'text-[#6B6D75] hover:text-[#1A1A1E]'
              }`}
            >
              {tab}
              {activeTab === tab && <span className="absolute bottom-[-1px] left-0 right-0 h-0.5 bg-[#1668D6] rounded-full" />}
            </button>
          ))}
        </DraggableTabsWrap>

        {activeTab === 'Today' && <TechnicianTodayTab detail={detail} />}
        {activeTab === 'This week' && <TechnicianThisWeekTab detail={detail} />}
        {activeTab === 'Recent visits' && <TechnicianRecentVisitsTab detail={detail} />}
        {activeTab === 'Quotes raised' && <TechnicianQuotesRaisedTab detail={detail} />}
        {activeTab === 'Details' && (
          <TechnicianDetailsTab profile={profile} onEditClick={() => setIsEditModalOpen(true)} />
        )}

        <EditTechnicianModal open={isEditModalOpen} onClose={() => setIsEditModalOpen(false)} technician={profile} />

        <MarkNotAvailableModal
          open={isUnavailableModalOpen}
          onClose={() => setIsUnavailableModalOpen(false)}
          technician={profile}
        />

        <RemoveTechnicianModal
          open={isRemoveModalOpen}
          onClose={() => setIsRemoveModalOpen(false)}
          technician={profile}
          onRemoved={() => navigate('/admin/technicians')}
        />
      </Container>
    </div>
  );
}

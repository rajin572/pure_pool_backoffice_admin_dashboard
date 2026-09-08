import { useState } from 'react';
import SpinLoader from '@/Components/ui/CustomUi/SpinLoader';
import PageWraper from '@/Components/ui/CustomUi/PageWraper';
import AssignModal from '@/Components/Overview/AssignModal';
import StatCards from '@/Components/Overview/StatCards';
import AttentionList from '@/Components/Overview/AttentionList';
import TeamList from '@/Components/Overview/TeamList';
import { IOverviewData } from '@/types';

const DUMMY_OVERVIEW_DATA: IOverviewData = {
  statCards: [
    { label: 'Customers', value: '45', sub: null, url: 'customers' },
    { label: 'Visits today', value: '22', sub: 'of 41 done', url: 'schedule' },
    { label: 'Open problems', value: '4', sub: null, url: 'problems' },
    { label: 'Quotes to price', value: '5', sub: null, url: 'quotes' },
    { label: 'New sign-ups', value: '6', sub: null, url: 'signups' },
    { label: 'Unpaid invoices', value: '€18,400', sub: null, url: 'invoices' },
  ],
  attentionItems: [
    {
      _id: "1",
      urgency: 'red',
      text: 'Emergency — water leak at Los Olivos Pool',
      age: '22 min ago',
      action: 'View',
      url: 'problems',
    },
    {
      _id: "2",
      urgency: 'amber',
      text: 'Quote needs pricing — pump for Miramar Hotel',
      age: '2 days ago',
      action: 'Price it',
      url: 'quotes',
    },
    {
      _id: "3",
      urgency: 'amber',
      text: 'Sign-up waiting — Elena Marín',
      age: '3 days ago',
      action: 'Review',
      url: 'signups',
    },
    {
      _id: "4",
      urgency: 'yellow',
      text: 'Request unassigned — green water, Ana Torres',
      age: '4 hours ago',
      action: 'Assign',
      url: 'requests',
      assignJob: { title: 'Green water — Ana Torres', address: 'Family Pool, Calle Robles 15' },
    },
    {
      _id: "5",
      urgency: 'yellow',
      text: 'Pool details to check — Villa Sol',
      age: '19 days ago',
      action: 'Check',
      url: 'pool-details',
    },
  ],
  teamMembers: [
    { _id: "1", initials: 'CM', name: 'Carlos Martínez', area: 'Madrid Norte', done: 5, total: 8, location: 'En route to Miramar Hotel', stale: false },
    { _id: "2", initials: 'JR', name: 'Javier Ruiz', area: 'Madrid Sur', done: 4, total: 7, location: 'At Villa Blanca Pool', stale: false },
    { _id: "3", initials: 'ET', name: 'Elena Torres', area: 'Madrid Oeste', done: 3, total: 5, location: 'Garden Pool, Majadahonda', stale: false },
    { _id: "4", initials: 'SR', name: 'Sofía Ramos', area: 'Madrid Norte', done: 4, total: 9, location: 'Last update 3 hours ago', stale: true },
    { _id: "5", initials: 'MS', name: 'Miguel Santos', area: 'Madrid Este', done: 4, total: 7, location: 'At Residencial Las Acacias', stale: false },
    { _id: "6", initials: 'DN', name: 'David Navarro', area: 'Madrid Centro', done: 2, total: 5, location: 'Community Pool, Lavapiés', stale: false },
  ],
};

export default function OverviewPage() {
  // const { data, isFetching } = useGetOverviewStatsQuery();
  // const overviewData = data?.data ?? DUMMY_OVERVIEW_DATA;
  const isFetching = false;
  const overviewData = DUMMY_OVERVIEW_DATA; // TODO: replace with real API data once the endpoint exists.

  const [assignModal, setAssignModal] = useState<{ open: boolean; jobTitle?: string; jobAddress?: string }>({ open: false });

  const openAssign = (jobTitle: string, jobAddress: string) => {
    setAssignModal({ open: true, jobTitle, jobAddress });
  };
  const closeAssign = () => setAssignModal({ open: false });

  const today = new Date();
  const dayName = today.toLocaleDateString('en-GB', { weekday: 'long' });
  const dateStr = today.toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' });
  const preTitle = `${dayName}, ${dateStr}`;

  return (
    <PageWraper
      className="bg-[#FBFBFA]"
      title="Overview"
      preTitle={preTitle}
      description="What needs your attention today"
    >
      {isFetching ? (
        <div className="py-20 flex justify-center"><SpinLoader /></div>
      ) : (
        <div className="space-y-8">
          <StatCards statCards={overviewData.statCards} />

          {/* Two-column section */}
          <div className="grid gap-6 items-start" style={{ gridTemplateColumns: '1fr 380px' }}>
            <AttentionList 
              attentionItems={overviewData.attentionItems} 
              onAssign={openAssign} 
            />
            <TeamList 
              teamMembers={overviewData.teamMembers} 
            />
          </div>
        </div>
      )}

      {assignModal.open && (
        <AssignModal
          open={assignModal.open}
          jobTitle={assignModal.jobTitle || ''}
          jobAddress={assignModal.jobAddress || ''}
          onClose={closeAssign}
        />
      )}
    </PageWraper>
  );
}

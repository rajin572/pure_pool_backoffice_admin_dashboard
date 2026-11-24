import SpinLoader from '@/Components/ui/CustomUi/SpinLoader';
import PageWraper from '@/Components/ui/CustomUi/PageWraper';
import StatCards from '@/Components/Overview/StatCards';
import AttentionList from '@/Components/Overview/AttentionList';
import TeamList from '@/Components/Overview/TeamList';
import {
  IAttentionItem,
  IStatCard,
  ITeamMember,
  INeedsAttentionItem,
  ITodaysTeamMember,
  TAttentionAction,
  TAttentionResourceType,
  TAttentionSeverity,
  UrgencyType,
} from '@/types';
import { useGetOverviewStatsQuery } from '@/redux/features/overview/overviewApi';

const money = (n: number) => new Intl.NumberFormat('en-IE', { style: 'currency', currency: 'EUR' }).format(n);

function timeAgo(iso: string): string {
  const diffMs = Date.now() - new Date(iso).getTime();
  const minutes = Math.floor(diffMs / 60000);
  if (minutes < 1) return 'just now';
  if (minutes < 60) return `${minutes} min ago`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours} hour${hours === 1 ? '' : 's'} ago`;
  const days = Math.floor(hours / 24);
  if (days < 7) return `${days} day${days === 1 ? '' : 's'} ago`;
  const weeks = Math.floor(days / 7);
  if (weeks < 5) return `${weeks} week${weeks === 1 ? '' : 's'} ago`;
  const months = Math.floor(days / 30);
  return `${months} month${months === 1 ? '' : 's'} ago`;
}

const URGENCY_BY_SEVERITY: Record<TAttentionSeverity, UrgencyType> = {
  CRITICAL: 'red',
  HIGH: 'red',
  MEDIUM: 'amber',
  LOW: 'yellow',
};

const ACTION_LABEL: Record<TAttentionAction, string> = {
  VIEW: 'View',
  PRICE: 'Price it',
  REVIEW: 'Review',
  ASSIGN: 'Assign',
  CHECK: 'Check',
};

const RESOURCE_PATH: Record<TAttentionResourceType, (id: string) => string> = {
  Incident: (id) => `emergency/${id}`,
  Quote: (id) => `quotes/${id}`,
  Signup: (id) => `signups/${id}`,
  ServiceRequest: (id) => `requests/${id}`,
  PoolCorrection: () => 'pool-corrections',
};

function toAttentionItem(item: INeedsAttentionItem, i: number): IAttentionItem {
  return {
    _id: `${item.resourceType}-${item.resourceId}-${i}`,
    urgency: URGENCY_BY_SEVERITY[item.severity] ?? 'yellow',
    text: item.title,
    age: timeAgo(item.at),
    action: ACTION_LABEL[item.action] ?? item.action,
    url: RESOURCE_PATH[item.resourceType]?.(item.resourceId) ?? '',
  };
}

function initialsOf(name: string): string {
  return name.split(/\s+/).filter(Boolean).slice(0, 2).map((p) => p[0]?.toUpperCase()).join('') || '?';
}

function toTeamMember(member: ITodaysTeamMember): ITeamMember {
  const staleAfterMs = 90 * 60000;
  const isStale = !!member.status && !!member.lastUpdateAt && Date.now() - new Date(member.lastUpdateAt).getTime() > staleAfterMs;
  const location = member.status
    ? member.status
    : member.lastUpdateAt
      ? `Last update ${timeAgo(member.lastUpdateAt)}`
      : member.working
        ? 'Not started yet'
        : 'Not working today';

  return {
    _id: member.technicianId,
    initials: initialsOf(member.name),
    name: member.name,
    area: member.area || '—',
    done: member.done,
    total: member.total,
    location,
    stale: isStale,
  };
}

export default function OverviewPage() {
  const { data, isFetching } = useGetOverviewStatsQuery(undefined, { pollingInterval: 60000 });
  const stats = data?.data;

  const statCards: IStatCard[] = stats
    ? [
      { label: 'Customers', value: String(stats.customers), sub: null, url: 'customers' },
      { label: 'Visits today', value: String(stats.visitsToday), sub: `${stats.visitsDone} of ${stats.visitsToday} done`, url: 'schedule' },
      { label: 'Open problems', value: String(stats.openProblems), sub: null, url: 'emergency' },
      { label: 'Quotes to price', value: String(stats.quotesToPrice), sub: null, url: 'quotes' },
      { label: 'New sign-ups', value: String(stats.newSignups), sub: null, url: 'signups' },
      { label: 'Unpaid invoices', value: money(stats.unpaidAmount), sub: null, url: 'invoices' },
    ]
    : [];

  const attentionItems = stats?.needsAttention.map(toAttentionItem) ?? [];
  const teamMembers = stats?.todaysTeam.map(toTeamMember) ?? [];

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
      {isFetching && !stats ? (
        <div className="py-20 flex justify-center"><SpinLoader /></div>
      ) : (
        <div className="space-y-8">
          <StatCards statCards={statCards} />

          <div className="grid grid-cols-1 lg:grid-cols-[1fr_380px] gap-6 items-start">
            <AttentionList attentionItems={attentionItems} />
            <TeamList teamMembers={teamMembers} />
          </div>
        </div>
      )}
    </PageWraper>
  );
}

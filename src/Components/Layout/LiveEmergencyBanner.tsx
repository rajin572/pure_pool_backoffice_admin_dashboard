import EmergencyBanner from '@/Components/ui/CustomUi/EmergencyBanner';
import { useGetIncidentsQuery } from '@/redux/features/emergency/emergencyApi';

const nameOf = (v: { name: string } | string | null | undefined) => (v && typeof v === 'object' ? v.name : v || 'a pool');

/** Shown on every admin page when there's an active (HIGH/CRITICAL, unresolved) incident. */
export default function LiveEmergencyBanner() {
  const { data } = useGetIncidentsQuery({ tab: 'emergencies' }, { pollingInterval: 30000 });
  const count = data?.meta?.counts?.emergencies ?? 0;
  const latest = data?.data?.[0];

  if (!count || !latest) return null;

  const what = latest.title || latest.type || 'Emergency';
  const message =
    count > 1
      ? `${count} active emergencies — latest: ${what} at ${nameOf(latest.poolId)}`
      : `Emergency at ${nameOf(latest.poolId)} — ${what}`;

  return <EmergencyBanner message={message} viewHref="/admin/emergency" />;
}

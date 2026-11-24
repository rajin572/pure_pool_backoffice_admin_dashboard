import { INavigationCounts } from '@/types';
import type { NavGroup } from './types';

/** Maps a nav item's `url` to its live count from `GET /dashboard/navigation-counts`. */
const COUNT_BY_URL: Partial<Record<string, keyof INavigationCounts>> = {
  emergency: 'emergency',
  requests: 'requests',
  quotes: 'quotes',
  signups: 'signups',
  'visit-reports': 'visitReports',
  invoices: 'invoices',
  contracts: 'contracts',
};

/** Returns `adminRoutes` with each matching item's `badge` set from live counts (omitted when 0). */
export function withLiveBadges(groups: NavGroup[], counts: INavigationCounts | undefined): NavGroup[] {
  if (!counts) return groups;
  return groups.map((group) => ({
    ...group,
    items: group.items.map((item) => {
      const countKey = typeof item.url === 'string' ? COUNT_BY_URL[item.url] : undefined;
      if (!countKey) return item;
      const n = counts[countKey];
      return { ...item, badge: n > 0 ? String(n) : undefined };
    }),
  }));
}

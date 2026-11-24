// Display shapes consumed by Components/Overview/*; OverviewPage.tsx builds these from the
// real `GET /dashboard/overview` response (`IOverviewStats`, in administration.type.ts).

export type UrgencyType = "red" | "amber" | "yellow";

export interface IAttentionItem {
  _id: string;
  urgency: UrgencyType;
  text: string;
  age: string;
  action: string;
  url: string;
}

export interface ITeamMember {
  _id: string;
  initials: string;
  name: string;
  area: string;
  done: number;
  total: number;
  location: string;
  stale: boolean;
}

export interface IStatCard {
  label: string;
  value: string;
  sub: string | null;
  url: string;
}

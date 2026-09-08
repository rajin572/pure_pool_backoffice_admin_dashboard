export type UrgencyType = "red" | "amber" | "yellow";

export interface IAssignJob {
  title: string;
  address: string;
}

export interface IAttentionItem {
  _id: string;
  urgency: UrgencyType;
  text: string;
  age: string;
  action: string;
  url: string;
  assignJob?: IAssignJob;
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

export interface IOverviewData {
  statCards: IStatCard[];
  attentionItems: IAttentionItem[];
  teamMembers: ITeamMember[];
}

export interface IGetOverviewResponse {
  success: boolean;
  statusCode: number;
  message: string;
  data: IOverviewData;
}

export interface ITechnician {
  id: number;
  name: string;
  area: string;
  done: number;
  total: number;
  km: number;
  suggested: boolean;
  available: boolean;
}

export interface IGetTechniciansResponse {
  success: boolean;
  statusCode: number;
  message: string;
  data: ITechnician[];
}

export interface IAssignJobPayload {
  jobId?: string; // Or jobTitle/address if jobId not available
  technicianId: number;
  day: string;
  time: string;
}

export interface IAssignJobResponse {
  success: boolean;
  statusCode: number;
  message: string;
  data: any;
}

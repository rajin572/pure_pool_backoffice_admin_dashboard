export type TechnicianStatus = 'working' | 'off' | 'not_available';

export interface ITechnicianListItem {
  id: string | number;
  name: string;
  initials: string;
  area: string;
  jobsDoneText: string;
  jobsDoneCount?: number;
  jobsTotalCount?: number;
  speciality: string;
  phone: string;
  isWorkingToday: boolean;
  status: TechnicianStatus;
  dotStatus: 'green' | 'amber';
  employeeNumber?: string;
  email?: string;
}

export interface ITechnicianWeekDay {
  day: string; // e.g. "Mon 19"
  total: number;
  done: number;
  isRestDay?: boolean;
}

export type QuoteOutcome = 'Being priced' | 'Sent to customer' | 'Accepted' | 'Turned down';

export interface ITechnicianQuote {
  id: string | number;
  whatsNeeded: string;
  customer: string;
  raisedDate: string;
  outcome: QuoteOutcome;
}

export interface ITechnicianVisit {
  id: string | number;
  customer: string;
  address: string;
  time: string;
  status: 'Done' | 'In progress' | 'Pending';
  poolType?: string;
  visitReportId?: string | number;
}

export interface ITechnicianUnavailableInfo {
  isUnavailable: boolean;
  from?: string; // e.g. "25/08/2026"
  until?: string; // e.g. "27/08/2026"
  reason?: 'Sick' | 'Holiday' | 'Training' | 'Other' | string;
  bookedVisitsCount?: number; // e.g. 14
  actionOnVisits?: 'move_to_others' | 'leave_unassigned';
}

export interface ITechnicianDetail {
  id: string | number;
  name: string;
  initials: string;
  area: string;
  employeeNumber: string;
  tenureText: string; // e.g. "With us since January 2021 – 5 years"
  startDate: string; // e.g. "15/01/2021"
  phone: string;
  email: string;
  speciality: string;
  visitsPerDay: number;
  notes: string;
  status: TechnicianStatus;
  todayStat: string; // e.g. "5 of 8 done"
  thisWeekStat: string; // e.g. "31 visits"
  onTimeStat: string; // e.g. "94%"
  unavailableInfo?: ITechnicianUnavailableInfo;
  weekSchedule?: ITechnicianWeekDay[];
  quotesRaised?: ITechnicianQuote[];
  todayVisits?: ITechnicianVisit[];
  recentVisits?: ITechnicianVisit[];
}

export interface ICreateTechnicianPayload {
  name: string;
  email: string;
  phone: string;
  speciality: string;
  employeeNumber: string;
  area: string;
  startDate?: string;
  notes?: string;
}

export interface IUpdateTechnicianPayload {
  name?: string;
  email?: string;
  phone?: string;
  speciality?: string;
  employeeNumber?: string;
  area?: string;
  notes?: string;
}

export interface IMarkUnavailablePayload {
  from: string;
  until: string;
  reason: 'Sick' | 'Holiday' | 'Training' | 'Other' | string;
  actionOnVisits: 'move_to_others' | 'leave_unassigned';
}

export interface IGetTechnicianListResponse {
  success: boolean;
  statusCode: number;
  message: string;
  data: {
    data: ITechnicianListItem[];
    total: number;
  };
}

export interface IGetTechnicianDetailsResponse {
  success: boolean;
  statusCode: number;
  message: string;
  data: ITechnicianDetail;
}

export interface ITechnicianActionResponse {
  success: boolean;
  statusCode: number;
  message: string;
  data?: any;
}

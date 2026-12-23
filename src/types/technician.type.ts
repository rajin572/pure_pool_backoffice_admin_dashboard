import { IApiResponse } from './api.type';

export interface ITechnicianUser {
  _id: string;
  name: string;
  email: string;
  phone?: string;
  role: string;
  accountStatus: string;
  avatarUrl?: string;
  createdAt?: string;
}

export interface ITechnicianLeave {
  _id?: string;
  from: string;
  to: string;
  reason?: string;
  kind: 'SICK' | 'HOLIDAY' | 'TRAINING' | 'OTHER';
  createdBy?: string;
}

export type TTechnicianKind = 'TECHNICIAN' | 'INSTALLER';

/** `TechnicianProfile`, as returned by `GET /technicians` and `GET /technicians/:id`. */
export interface ITechnicianProfile {
  _id: string;
  userId: ITechnicianUser | null;
  /** Installers get installation jobs only; technicians the regular visits. Missing = TECHNICIAN. */
  kind?: TTechnicianKind;
  employeeCode?: string;
  jobTitle?: string;
  specialties?: string[];
  area?: string;
  startDate?: string;
  notes?: string;
  dailyCapacity: number;
  workingDays: number[];
  shiftStart: string;
  shiftEnd: string;
  leaves: ITechnicianLeave[];
  removedAt?: string;
  baseLocation?: { lat: number; lng: number };
  unavailable: boolean;
  active: boolean;
  // List-only fields added by `listTechnicians`
  workingToday?: boolean;
  today?: {
    done: number;
    total: number;
    status: string;
    lastUpdateAt?: string;
    current?: { state: 'AT' | 'EN_ROUTE'; pool?: string; visitId: string } | null;
  };
}

export interface IGetTechniciansParams {
  active?: boolean;
  area?: string;
  workingToday?: boolean;
  search?: string;
}

export interface IGetTechnicianProfilesResponse {
  success: true;
  data: ITechnicianProfile[];
  meta: { total: number; workingToday: number; areas: string[] };
}

export interface ITechnicianVisitRow {
  _id: string;
  poolId?: { _id: string; name: string; propertyId?: { address?: string; city?: string } } | null;
  customerId?: { _id: string; name: string } | null;
  scheduledAt: string;
  status: string;
}

export interface ITechnicianQuoteRow {
  _id: string;
  number?: string;
  title?: string;
  category?: string;
  status: string;
  createdAt: string;
  poolId?: { _id: string; name: string } | null;
}

export interface ITechnicianWeekDay {
  date: string;
  visits: number;
  done: number;
  dayOff: boolean;
}

export interface ITechnicianDetail {
  profile: ITechnicianProfile;
  stats: {
    today: { done: number; total: number };
    thisWeek: number;
    onTimePercent: number | null;
    withUsSince?: string;
  };
  today: ITechnicianVisitRow[];
  thisWeek: ITechnicianVisitRow[];
  weekDays: ITechnicianWeekDay[];
  recentVisits: ITechnicianVisitRow[];
  quotesRaised: ITechnicianQuoteRow[];
}

export type IGetTechnicianDetailsResponse = IApiResponse<ITechnicianDetail>;

export interface ICreateTechnicianPayload {
  name: string;
  email: string;
  /** 12 to 72 characters; without it the backend emails a setup code instead */
  password?: string;
  phone?: string;
  jobTitle?: string;
  specialties?: string[];
  area?: string;
  notes?: string;
  startDate?: string;
  kind?: TTechnicianKind;
  dailyCapacity?: number;
  workingDays?: number[];
  shiftStart?: string;
  shiftEnd?: string;
  employeeCode?: string;
}

export type ICreateTechnicianResponse = IApiResponse<{
  user: { id: string; name: string; email: string; role: string };
  profile: ITechnicianProfile;
  invited: boolean;
  invitationEmailed: boolean;
  setupToken?: string;
}>;

export interface IUpdateTechnicianPayload {
  name?: string;
  email?: string;
  phone?: string;
  jobTitle?: string;
  specialties?: string[];
  area?: string;
  notes?: string;
  dailyCapacity?: number;
  workingDays?: number[];
  shiftStart?: string;
  shiftEnd?: string;
  employeeCode?: string;
  kind?: TTechnicianKind;
  active?: boolean;
}

export type IUpdateTechnicianResponse = IApiResponse<ITechnicianProfile>;

export type IAvailabilityImpactResponse = IApiResponse<{
  bookedVisits: number;
  visits: ITechnicianVisitRow[];
}>;

export interface ISetUnavailabilityPayload {
  from: string;
  to: string;
  kind: 'SICK' | 'HOLIDAY' | 'TRAINING' | 'OTHER';
  reason?: string;
  action?: 'REASSIGN' | 'LEAVE_UNASSIGNED';
}

export type ITechnicianActionResponse = IApiResponse<{
  profile: ITechnicianProfile;
  released: number;
  reassigned: number;
  unassigned: number;
}>;

export interface IRemoveTechnicianPayload {
  action?: 'REASSIGN' | 'LEAVE_UNASSIGNED';
}

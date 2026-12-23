import { IApiResponse, IApiListResponse } from './api.type';

export type TVisitStatus =
  | 'SCHEDULED'
  | 'ASSIGNED'
  | 'EN_ROUTE'
  | 'IN_PROGRESS'
  | 'SUBMITTED'
  | 'COMPLETED'
  | 'CANCELLED'
  | 'MISSED';

export type TVisitType = 'INSTALLATION' | 'MAINTENANCE' | 'REPAIR' | 'EXTRA' | 'EMERGENCY' | 'INSPECTION';

export type TVisitCategory =
  | 'MAINTENANCE'
  | 'CHEMICAL_TREATMENT'
  | 'EQUIPMENT_REPAIR'
  | 'ALGAE_TREATMENT'
  | 'INSPECTION'
  | 'CLEANING'
  | 'INSTALLATION'
  | 'EMERGENCY'
  | 'OTHER';

export type TVisitUrgency = 'NORMAL' | 'URGENT' | 'EMERGENCY';
export type TCancelReasonCode = 'CUSTOMER_REQUESTED' | 'NO_LONGER_NEEDED' | 'RESCHEDULING' | 'OTHER';

export interface IVisitPoolRef {
  _id: string;
  name: string;
  /** `GET /visit-reports/:id` populates the pool's customer here while `visit.customerId` stays a plain id. */
  customerId?: { _id: string; name: string } | string | null;
  photos?: string[];
  propertyId?: { _id: string; name?: string; address?: string; city?: string; postalCode?: string; location?: { lat: number; lng: number } } | null;
}

export interface IVisitPersonRef {
  _id: string;
  name: string;
  phone?: string;
  email?: string;
  avatarUrl?: string;
}

export interface IVisit {
  _id: string;
  poolId: IVisitPoolRef | string;
  customerId: IVisitPersonRef | string;
  technicianId: IVisitPersonRef | string | null;
  scheduleId?: string | null;
  quoteId?: string | null;
  serviceRequestId?: string | null;
  contractId?: string | null;
  type: TVisitType;
  status: TVisitStatus;
  category?: TVisitCategory;
  urgency: TVisitUrgency;
  title?: string;
  notes?: string;
  scheduledAt: string;
  plannedDurationMinutes: number;
  enRouteAt?: string | null;
  startedAt?: string | null;
  completedAt?: string | null;
  fieldCompletedAt?: string | null;
  sequence?: number;
  assignmentSource?: 'PRIMARY' | 'MANUAL' | 'AUTO';
  autoAssignAttemptedAt?: string | null;
  autoAssignReason?: string | null;
  cancelReason?: string;
  cancelReasonCode?: TCancelReasonCode;
  cancelledAt?: string | null;
  rescheduledFrom?: string | null;
  /** "Could not go ahead" history, oldest first. */
  replans?: IVisitReplan[];
}

export type TReplanReasonCode =
  | 'TECHNICIAN_SICK'
  | 'TECHNICIAN_HOLIDAY'
  | 'TECHNICIAN_UNAVAILABLE'
  | 'WEATHER'
  | 'NO_ACCESS'
  | 'OTHER';

export interface IVisitReplan {
  at: string;
  by?: string;
  reasonCode: TReplanReasonCode;
  reason?: string;
  fromTechnicianId?: string;
  fromScheduledAt?: string;
}

/** `POST /visits/:id/replan` body. */
export interface IReplanVisitBody {
  reasonCode: TReplanReasonCode;
  reason?: string;
  technicianId?: string;
  scheduledAt?: string;
  force?: boolean;
}

export interface IGetVisitsParams {
  [key: string]: string | number | boolean | undefined;
  poolId?: string;
  customerId?: string;
  technicianId?: string;
  status?: string;
  type?: string;
  unassigned?: boolean;
  date?: string;
  from?: string;
  to?: string;
  sort?: 'asc' | 'desc';
  page?: number;
  limit?: number;
}

export type IGetVisitsResponse = IApiListResponse<IVisit>;

export interface ICreateVisitPayload {
  poolId: string;
  category?: TVisitCategory;
  type?: TVisitType;
  quoteId?: string;
  scheduledAt: string;
  urgency?: TVisitUrgency;
  title?: string;
  plannedDurationMinutes?: number;
  notes?: string;
  technicianId?: string;
  autoAssign?: boolean;
}

export type ICreateVisitResponse = IApiResponse<IVisit & { assignment: { status: string; technicianId?: string } | null }>;

export interface IAssignVisitBody {
  technicianId: string;
}

export interface IRescheduleVisitBody {
  scheduledAt: string;
  plannedDurationMinutes?: number;
  force?: boolean;
}

export type IRescheduleVisitResponse = IApiResponse<IVisit> & { meta: { warning: string | null } };

export interface IVisitStatusBody {
  status: TVisitStatus;
  reason?: string;
  reasonCode?: TCancelReasonCode;
}

export interface IBulkAssignBody {
  visitIds?: string[];
  date?: string;
}

export interface IBulkAssignResultRow {
  id: string;
  status: 'assigned' | 'already_assigned' | 'manual_queue';
  technicianId?: string;
  reason?: string;
}

export type IBulkAssignResponse = IApiResponse<{ results: IBulkAssignResultRow[]; assigned: number; manualQueue: number }>;

export interface ITechnicianSuggestion {
  technicianId: string;
  profileId: string;
  /** Installers get installation jobs only; technicians the regular visits. */
  kind?: 'TECHNICIAN' | 'INSTALLER';
  name: string;
  avatarUrl?: string;
  area?: string;
  specialties?: string[];
  available: boolean;
  reason: string | null;
  /** Off duty at this time. Only bookable for emergencies (`emergency: true`). */
  outsideShift?: boolean;
  load: { assigned: number; capacity: number; hasRoom: boolean };
  distanceKm: number | null;
  suggested?: boolean;
}

export type IGetTechnicianSuggestionsResponse = IApiResponse<ITechnicianSuggestion[]>;

/* ------------------------------- Schedule board / calendar ------------------------------- */

export interface IScheduleBoardSlot {
  sequence: number;
  visit: IVisit;
}

export interface IScheduleBoardTechnician {
  technicianId: string;
  name: string;
  avatarUrl?: string;
  area?: string;
  workingToday: boolean;
  done: number;
  total: number;
  capacity: number;
  visits: IScheduleBoardSlot[];
}

export interface IScheduleBoardRequest {
  _id: string;
  kind: string;
  urgency: string;
  description: string;
  createdAt: string;
  customerId: { _id: string; name: string } | null;
  poolId: { _id: string; name: string; propertyId?: { address?: string; city?: string } | null } | null;
}

export interface IScheduleBoard {
  date: string;
  unassigned: IVisit[];
  requestsToSchedule: IScheduleBoardRequest[];
  technicians: IScheduleBoardTechnician[];
  counts: { total: number; done: number; unassigned: number };
}

export type IGetScheduleBoardResponse = IApiResponse<IScheduleBoard>;

export interface IScheduleCalendarDay {
  date: string;
  total: number;
  done: number;
  unassigned: number;
}

export interface IScheduleCalendar {
  from: string;
  to: string;
  days: IScheduleCalendarDay[];
}

export type IGetScheduleCalendarResponse = IApiResponse<IScheduleCalendar>;

/* ------------------------------- Maintenance schedules ------------------------------- */

export type TScheduleFrequency = 'WEEKLY' | 'FORTNIGHTLY' | 'CUSTOM';

export interface ISchedule {
  _id: string;
  poolId: { _id: string; name: string } | string;
  planId?: string;
  contractId: string;
  technicianId: { _id: string; name: string } | string | null;
  frequency: TScheduleFrequency;
  weekDay: number;
  startTime: string;
  serviceMinutes: number;
  startDate?: string;
  endDate?: string;
  active: boolean;
}

export type IGetSchedulesResponse = IApiResponse<ISchedule[]>;

export interface ICreateScheduleBody {
  poolId: string;
  contractId?: string;
  technicianId?: string;
  frequency: TScheduleFrequency;
  weekDay: number;
  startTime: string;
  startDate?: string;
  endDate?: string;
  serviceMinutes?: number;
  replace?: boolean;
  generate?: boolean;
}

export type ICreateScheduleResponse = IApiResponse<ISchedule & { generated: { created: number; reason?: string } | null }>;

export interface IGenerateScheduleBody {
  horizonDays?: number;
}

export type IGenerateScheduleResponse = IApiResponse<{ created: number; reason?: string }>;

/* ------------------------------- Visit details (GET /visits/:id) ------------------------------- */

export interface IVisitLastVisitSummary {
  date: string;
  technician?: string;
  readings: { key: string; name: string; value: number; unit: string; status: string }[];
}

export interface IVisitEquipmentItem {
  _id: string;
  type: string;
  brand?: string;
  model?: string;
  condition: string;
  status: string;
  warrantyStatus: 'VALID' | 'EXPIRED' | 'UNKNOWN';
}

export interface IVisitDetails {
  visit: IVisit;
  timeOnSiteMinutes: number | null;
  lastVisit: IVisitLastVisitSummary | null;
  lastValues: Record<string, number[]>;
  waterRanges: Record<string, { name: string; unit: string; min?: number; goodFrom: number; goodTo: number; max?: number }>;
  equipment: IVisitEquipmentItem[];
  officeNote?: string | null;
  equipmentNotes?: string;
  report: IVisitReport | null;
  firstVisit: boolean;
}

export type IGetVisitDetailsResponse = IApiResponse<IVisitDetails>;

/* ------------------------------- Visit reports ------------------------------- */

export type TVisitReportStatus = 'DRAFT' | 'TO_CHECK' | 'SENT_BACK' | 'APPROVED';
export type TReturnIssue = 'NOT_ENOUGH_PHOTOS' | 'READINGS_WRONG' | 'WORK_NOT_FINISHED' | 'VISIT_TOO_SHORT' | 'OTHER';

export interface IVisitReportPhoto {
  url: string;
  uploadedAt: string;
}

export interface IVisitReportChemical {
  name: string;
  quantity: number;
  unit: string;
  reason?: string;
  allowanceQuantity?: number;
  excessReviewStatus?: 'INCLUDED' | 'PENDING_REVIEW' | 'APPROVED' | 'WAIVED';
}

export interface IVisitReportPart {
  name: string;
  quantity: number;
  unit: string;
  quoteRequired?: boolean;
}

export interface IVisitReportFlag {
  code: string;
  severity: 'MEDIUM' | 'HIGH';
  message: string;
}

export interface IVisitReportHistoryEntry {
  at: string;
  by: string;
  action: string;
  note?: string;
}

export interface IVisitReport {
  _id: string;
  visitId: string | IVisit;
  poolId: string;
  technicianId: { _id: string; name: string } | string;
  status: TVisitReportStatus;
  version: number;
  waterReadings: { name: string; value: number; unit?: string }[];
  beforePhotos: IVisitReportPhoto[];
  afterPhotos: IVisitReportPhoto[];
  checklist: { task: string; done: boolean }[];
  chemicals: IVisitReportChemical[];
  parts: IVisitReportPart[];
  customerNotes?: string;
  /** Technician's advice to the customer (max 2000); the customer sees it once the report is approved. */
  recommendation?: string;
  internalNotes?: string;
  flags: IVisitReportFlag[];
  durationMinutes?: number;
  submittedAt?: string;
  returnReason?: string;
  returnIssues?: TReturnIssue[];
  approvedBy?: string;
  approvedAt?: string;
  history: IVisitReportHistoryEntry[];
  createdAt: string;
  updatedAt: string;
  // List-view summary fields (added by the backend on `GET /visit-reports`).
  date?: string;
  visitType?: string;
  visitCategory?: string;
  technicianName?: string;
  technicianTitle?: string;
  poolName?: string;
  customerName?: string;
  ph?: number;
  chlorine?: number;
  alkalinity?: number;
  temperature?: number;
  photoCount?: number;
}

export interface IGetVisitReportsParams {
  [key: string]: string | number | boolean | undefined;
  status?: TVisitReportStatus;
  poolId?: string;
  flagged?: boolean;
  page?: number;
  limit?: number;
}

export type IGetVisitReportsResponse = IApiListResponse<IVisitReport> & { meta: IApiListResponse<IVisitReport>['meta'] & { counts?: Record<string, number> } };

export interface IVisitReportReadingRow {
  key: string;
  name: string;
  value: number;
  unit: string;
  range: { min?: number; goodFrom: number; goodTo: number; max?: number } | null;
  status: 'GOOD' | 'WARNING' | 'BAD' | 'UNKNOWN';
  direction?: 'LOW' | 'HIGH';
  lastVisit: number | null;
  change: number | null;
  lastSix: (number | null)[];
}

export interface IVisitReportDetail extends IVisitReport {
  visit: IVisit;
  arrivedAt?: string | null;
  leftAt?: string | null;
  readingsTable: IVisitReportReadingRow[];
  queue: { position: number; total: number };
}

export type IVisitReportDetailResponse = IApiResponse<IVisitReportDetail>;

export interface IReviewVisitReportBody {
  approve: boolean;
  reason?: string;
  issues?: TReturnIssue[];
}

export type IReviewVisitReportResponse = IApiResponse<IVisitReport> & { meta?: { followUps: Record<string, unknown> } };

export interface IOfficeCreateReportBody {
  visitId: string;
  waterReadings?: { name: string; value: number; unit?: string }[];
  beforePhotos?: { url: string }[];
  afterPhotos?: { url: string }[];
  checklist?: { task: string; done: boolean }[];
  chemicals?: { name: string; quantity: number; unit: string; reason?: string }[];
  customerNotes?: string;
  internalNotes?: string;
}

export type IOfficeCreateReportResponse = IApiResponse<IVisitReport>;

/**
 * `POST /visits/:id/complimentary-entitlement` result (`applyExtraVisitAllowance`):
 * free visit used, already recorded, or the allowance is spent and a pending charge was queued.
 */
export interface IExtraVisitAllowanceResult {
  free: boolean;
  alreadyRecorded?: boolean;
  reason?: string;
  record?: { freeVisitsAllowed: number; freeVisitsUsed: number; contractYear: number };
  pendingCharge?: { _id: string; status: string };
}
export type IRecordExtraVisitAllowanceResponse = IApiResponse<IExtraVisitAllowanceResult>;

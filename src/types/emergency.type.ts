import { IApiResponse, IApiListResponse } from './api.type';
import { IVisit } from './visit.type';

// Backend model/endpoints are "Incident" (`/incidents`); the admin nav still calls the
// screen "Emergency", so this file keeps its original name and folder.

export type TIncidentSeverity = 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';
export type TIncidentStatus = 'OPEN' | 'ACKNOWLEDGED' | 'ASSIGNED' | 'IN_PROGRESS' | 'RESOLVED';
export type TIncidentDisplayStatus = 'OPEN' | 'BEING_HANDLED' | 'SORTED';
export type TIncidentTab = 'open' | 'handling' | 'sorted' | 'emergencies';

export interface IIncidentPersonRef {
  _id: string;
  name: string;
  phone?: string;
  role?: string;
}

export interface IIncidentPoolRef {
  _id: string;
  name: string;
  propertyId?: { address?: string; city?: string; location?: { lat: number; lng: number } } | null;
}

export interface IIncident {
  _id: string;
  number?: string;
  poolId: IIncidentPoolRef | string;
  customerId: IIncidentPersonRef | string | null;
  serviceRequestId?: string | null;
  visitId?: string | IVisit | null;
  reportedBy: IIncidentPersonRef | string;
  title?: string;
  type?: string;
  description: string;
  attachments: string[];
  severity: TIncidentSeverity;
  status: TIncidentStatus;
  displayStatus: TIncidentDisplayStatus;
  isEmergency: boolean;
  assigneeId?: IIncidentPersonRef | string | null;
  acknowledgedAt?: string | null;
  resolvedAt?: string | null;
  resolutionNote?: string | null;
  createdAt: string;
  updatedAt: string;
}

// The backend returns a flat list (max 100, newest first) with no pagination — only `tab`/`status` filter it.
export interface IGetIncidentsParams {
  [key: string]: string | number | boolean | undefined;
  tab?: TIncidentTab;
  status?: string;
}

export type IGetIncidentsResponse = IApiListResponse<IIncident>;
export type IGetIncidentDetailResponse = IApiResponse<IIncident>;

export interface IDispatchIncidentBody {
  technicianId: string;
  scheduledAt?: string;
  plannedDurationMinutes?: number;
}

export type IDispatchIncidentResponse = IApiResponse<{ incident: IIncident; visit: IVisit }>;

export interface IUpdateIncidentBody {
  status: 'ACKNOWLEDGED' | 'ASSIGNED' | 'IN_PROGRESS' | 'RESOLVED';
  assigneeId?: string;
  note?: string;
}

export type IUpdateIncidentResponse = IApiResponse<IIncident>;

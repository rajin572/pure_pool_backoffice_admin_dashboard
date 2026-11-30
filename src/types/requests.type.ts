import { IApiResponse, IApiListResponse } from './api.type';
import { IVisit } from './visit.type';

export type TRequestKind = 'EQUIPMENT' | 'WATER_QUALITY' | 'CLEANING' | 'EMERGENCY' | 'INSPECTION' | 'OTHER';
export type TRequestUrgency = 'LOW' | 'NORMAL' | 'HIGH' | 'URGENT' | 'EMERGENCY';
export type TRequestStatus = 'NEW' | 'ASSIGNED' | 'IN_PROGRESS' | 'DONE' | 'CANCELLED';
export type TRequestCustomerStatus = 'SUBMITTED' | 'SCHEDULED' | 'IN_PROGRESS' | 'COMPLETED' | 'CANCELLED';

export const REQUEST_KIND_LABEL: Record<TRequestKind, string> = {
  EQUIPMENT: 'Equipment breakdown',
  WATER_QUALITY: 'Water quality issue',
  CLEANING: 'Cleaning',
  EMERGENCY: 'Emergency',
  INSPECTION: 'Inspection',
  OTHER: 'General question',
};

export interface IRequestPersonRef {
  _id: string;
  name: string;
  phone?: string;
  email?: string;
}

export interface IRequestPoolRef {
  _id: string;
  name: string;
  propertyId?: { address?: string; city?: string } | null;
}

export interface IServiceRequestVisitRef {
  _id: string;
  scheduledAt: string;
  status: string;
  technicianId?: { _id: string; name: string } | string | null;
}

export interface IServiceRequest {
  _id: string;
  number?: string;
  customerId: IRequestPersonRef | string;
  poolId: IRequestPoolRef | string;
  createdBy: string;
  kind: TRequestKind;
  urgency: TRequestUrgency;
  description: string;
  attachments: string[];
  status: TRequestStatus;
  customerStatus: TRequestCustomerStatus;
  title: string;
  technicianId?: IRequestPersonRef | string | null;
  assignedBy?: IRequestPersonRef | string | null;
  assignedAt?: string | null;
  resolvedAt?: string | null;
  cancelReason?: string | null;
  visitId?: IServiceRequestVisitRef | string | null;
  createdAt: string;
  updatedAt: string;
}

export interface IServiceRequestVisitSummary {
  scheduledAt?: string | null;
  arrivedAt?: string | null;
  leftAt?: string | null;
  durationMinutes?: number;
  whatWasDone?: string;
  reportId?: string;
  reportStatus?: string;
}

export interface IServiceRequestDetail extends IServiceRequest {
  incident?: { status: string; severity: string; number?: string } | null;
  visitSummary?: IServiceRequestVisitSummary | null;
}

export interface IGetRequestsParams {
  [key: string]: string | number | boolean | undefined;
  status?: string;
  poolId?: string;
  urgency?: string;
  page?: number;
  limit?: number;
}

/** `POST /service-requests` body (`workflow-validation.js` `createRequest`). The office may call it on a customer's behalf. */
export interface ICreateRequestBody {
  poolId: string;
  kind?: TRequestKind;
  urgency?: TRequestUrgency;
  description: string;
  attachments?: string[];
}
export type ICreateRequestResponse = IApiResponse<IServiceRequest & { incidentId?: string }>;

export type IGetRequestsResponse = IApiListResponse<IServiceRequest>;
export type IGetRequestDetailResponse = IApiResponse<IServiceRequestDetail>;

export interface IAssignRequestBody {
  scheduledAt: string;
  technicianId?: string;
  plannedDurationMinutes?: number;
}

export type IAssignRequestResponse = IApiResponse<{ request: IServiceRequest; visit: IVisit; queued: boolean }>;

export interface IUnassignRequestBody {
  reason?: string;
}

export type IUnassignRequestResponse = IApiResponse<IServiceRequest>;

export interface IUpdateRequestStatusBody {
  status: 'CANCELLED' | 'IN_PROGRESS' | 'DONE';
  reason?: string;
}

export type IUpdateRequestStatusResponse = IApiResponse<IServiceRequest>;

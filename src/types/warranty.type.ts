import { IApiResponse, IListMeta } from './api.type';
import { IPoolEquipmentItem } from './pool.type';

export type TWarrantyStatus = 'OPEN' | 'IN_REVIEW' | 'APPROVED' | 'REJECTED' | 'RESOLVED';

export const WARRANTY_STATUS_LABEL: Record<TWarrantyStatus, string> = {
  OPEN: 'New',
  IN_REVIEW: 'Under review',
  APPROVED: 'Approved',
  REJECTED: 'Not covered',
  RESOLVED: 'Resolved',
};

/** Which statuses the "Open" and "Closed" tabs hold (same split as the server's `tab`). */
export const WARRANTY_OPEN_STATUSES: TWarrantyStatus[] = ['OPEN', 'IN_REVIEW', 'APPROVED'];
export const WARRANTY_CLOSED_STATUSES: TWarrantyStatus[] = ['REJECTED', 'RESOLVED'];

export interface IWarrantyPerson {
  _id: string;
  name: string;
  phone?: string;
  email?: string;
}

export interface IWarrantyOpenedBy {
  _id?: string;
  name: string;
  role: string;
}

/** Fields shared by the list rows and the detail. */
export interface IWarrantyClaimBase {
  _id: string;
  /** e.g. "WAR-2026-0001" */
  number: string;
  machine: string;
  model?: string;
  serialNumber?: string;
  installedAt?: string;
  warrantyEndsAt?: string;
  /** true = in warranty, false = expired, null = unknown. */
  withinWarranty: boolean | null;
  description: string;
  photos: string[];
  status: TWarrantyStatus;
  openedByRole: string;
  resolution?: string;
  resolvedAt?: string;
  createdAt: string;
}

/** `GET /warranty-claims` row. */
export interface IWarrantyClaim extends IWarrantyClaimBase {
  poolId: { _id: string; name: string } | null;
  customerId: { _id: string; name: string; phone?: string } | null;
  openedBy: IWarrantyOpenedBy | null;
}

export interface IWarrantyEvent {
  type: 'OPENED' | 'STATUS' | 'NOTE';
  status: TWarrantyStatus;
  at: string;
  by?: IWarrantyOpenedBy | null;
  note?: string;
}

/** `GET /warranty-claims/:id`. */
export interface IWarrantyClaimDetail extends IWarrantyClaimBase {
  poolId: { _id: string; name: string; propertyId?: { address?: string; city?: string } | null } | null;
  customerId: { _id: string; name: string; phone?: string; email?: string } | null;
  openedBy: IWarrantyOpenedBy | null;
  equipmentId: IPoolEquipmentItem | null;
  visitId: { _id: string; scheduledAt: string; status: string; type: string; technicianId?: { _id: string; name: string } | string | null } | null;
  events: IWarrantyEvent[];
}

export interface IGetWarrantyClaimsParams {
  [key: string]: string | number | undefined;
  tab?: 'open' | 'closed';
  status?: string;
  poolId?: string;
  customerId?: string;
  equipmentId?: string;
  searchTerm?: string;
  page?: number;
  limit?: number;
}

export interface IGetWarrantyClaimsResponse {
  success: true;
  data: IWarrantyClaim[];
  /** `counts` per status ignore the tab/status filter. */
  meta: IListMeta & { counts?: Partial<Record<TWarrantyStatus, number>> };
}

export type IGetWarrantyClaimResponse = IApiResponse<IWarrantyClaimDetail>;

export interface ICreateWarrantyClaimBody {
  poolId: string;
  equipmentId?: string;
  /** Required when no `equipmentId`. */
  machine?: string;
  model?: string;
  serialNumber?: string;
  description: string;
  /** Up to 8 URLs from `POST /uploads`. */
  photos?: string[];
}

export type ICreateWarrantyClaimResponse = IApiResponse<IWarrantyClaim>;

export interface IUpdateWarrantyClaimBody {
  status?: 'IN_REVIEW' | 'APPROVED' | 'REJECTED' | 'RESOLVED';
  note?: string;
  resolution?: string;
  visitId?: string | null;
}

export type IUpdateWarrantyClaimResponse = IApiResponse<IWarrantyClaimBase>;

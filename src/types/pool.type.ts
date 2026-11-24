import { IApiResponse, IApiListResponse } from './api.type';

export interface IPoolListItem {
  _id: string;
  name: string;
  status: string;
  maintenanceActive?: boolean;
  customerId: { _id: string; name: string; phone?: string; email?: string } | string;
  propertyId: { _id: string; name?: string; address?: string; city?: string; postalCode?: string } | string | null;
}

export interface IGetPoolsParams {
  [key: string]: string | number | boolean | undefined;
  search?: string;
  customerId?: string;
  status?: string;
  page?: number;
  limit?: number;
}

export type IGetPoolsResponse = IApiListResponse<IPoolListItem>;

export interface IPoolEquipmentItem {
  _id: string;
  poolId: string;
  type: string;
  brand?: string;
  model?: string;
  serialNumber?: string;
  installedAt?: string;
  warrantyEndsAt?: string;
  status: 'ACTIVE' | 'REPAIR_NEEDED' | 'REPLACED' | 'REMOVED';
  condition: 'GOOD' | 'AGEING' | 'POOR';
  notes?: string;
  warrantyStatus?: 'VALID' | 'EXPIRED' | 'UNKNOWN';
}

export type IGetPoolEquipmentResponse = IApiListResponse<IPoolEquipmentItem>;

export interface ICreateEquipmentPayload {
  poolId: string;
  type: string;
  brand?: string;
  model?: string;
  serialNumber?: string;
  installedAt?: string;
  condition?: 'GOOD' | 'AGEING' | 'POOR';
  notes?: string;
}

export type ICreateEquipmentResponse = IApiResponse<IPoolEquipmentItem>;

export interface IUpdateEquipmentPayload {
  status?: 'ACTIVE' | 'REPAIR_NEEDED' | 'REPLACED' | 'REMOVED';
  condition?: 'GOOD' | 'AGEING' | 'POOR';
  notes?: string;
}

export type IUpdateEquipmentResponse = IApiResponse<IPoolEquipmentItem>;

export interface IPoolWaterReading {
  key: string;
  name: string;
  value: number;
  unit: string;
  range: { min?: number; goodFrom: number; goodTo: number; max?: number } | null;
  status: 'GOOD' | 'WARNING' | 'BAD' | 'UNKNOWN';
  direction?: 'LOW' | 'HIGH';
}

export interface IPoolWaterData {
  poolId: string;
  recordedAt: string | null;
  recordedBy: string | null;
  overall: 'NO_DATA' | 'BALANCED' | 'WATCH' | 'ATTENTION';
  readings: IPoolWaterReading[];
  ranges: Record<string, { name: string; unit: string; min?: number; goodFrom: number; goodTo: number; max?: number }>;
  history: Record<string, { date: string; value: number }[]>;
}

export type IGetPoolWaterResponse = IApiResponse<IPoolWaterData>;

export interface IPoolCorrectionChange {
  field: string;
  oldValue: unknown;
  newValue: unknown;
}

export interface IPoolCorrection {
  _id: string;
  poolId: { _id: string; name: string; customerId: { _id: string; name: string } | null } | string;
  visitId?: string;
  technicianId?: { _id: string; name: string } | null;
  requestedBy?: { _id: string; name: string; role: string } | null;
  source: 'TECHNICIAN' | 'CUSTOMER' | 'OFFICE';
  changes: IPoolCorrectionChange[];
  commercialReviewRequired: boolean;
  status: 'APPLIED' | 'REVIEW_REQUIRED' | 'APPROVED' | 'REJECTED';
  reviewedBy?: string;
  reviewedAt?: string;
  reviewNote?: string;
  createdAt: string;
}

export interface IGetPoolCorrectionsParams {
  status?: 'APPLIED' | 'REVIEW_REQUIRED' | 'APPROVED' | 'REJECTED';
  poolId?: string;
  page?: number;
  limit?: number;
}

export type IGetPoolCorrectionsResponse = IApiListResponse<IPoolCorrection>;

export interface IReviewCorrectionBody {
  approve: boolean;
  reason?: string;
  priceAdjustment?: { amount: number; description?: string; validForDays?: number };
}

export type IReviewCorrectionResponse = IApiResponse<
  IPoolCorrection & { priceAdjustmentQuote: { _id: string; number?: string; total: number } | null }
>;

export interface IExtraVisitEntitlement {
  _id: string;
  poolId: string;
  contractId: string;
  contractYear: number;
  freeVisitsAllowed: number;
  freeVisitsUsed: number;
  consumedVisitIds: string[];
  createdAt: string;
}

export type IGetExtraVisitEntitlementsResponse = IApiResponse<IExtraVisitEntitlement[]> & {
  meta: { policy: { enabled: boolean; freeVisitsPerYear: number; clientApproved: boolean } };
};

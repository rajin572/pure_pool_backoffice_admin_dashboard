import { IApiResponse, IApiListResponse } from './api.type';

export type TCustomerAccountStatus =
  | 'PENDING'
  | 'APPROVED'
  | 'REJECTED'
  | 'SUSPENDED';

export type TContractStatus = 'ACTIVE' | 'ENDING_SOON' | 'NONE' | string;
export type TPaymentStatus = 'UP_TO_DATE' | 'OVERDUE';

/** One row of `GET /customers` (`customers.service.js` `customerSummaries`). */
export interface ICustomerListItem {
  _id: string;
  name: string;
  email: string;
  phone?: string;
  accountStatus: TCustomerAccountStatus;
  /** Set when the customer asked to delete the account and the office has not acted yet. */
  deletionRequestedAt?: string;
  createdAt: string;
  customerType: 'BUSINESS' | 'RESIDENTIAL';
  poolCount: number;
  area: string | null;
  billing: { label: string; until?: string } | null;
  contractStatus: TContractStatus;
  paymentStatus: TPaymentStatus;
  overdueAmount: number;
  lastVisitAt: string | null;
}

export interface IGetCustomersParams {
  page?: number;
  limit?: number;
  search?: string;
  status?: TCustomerAccountStatus;
  blocked?: boolean;
  deletionRequested?: boolean;
  sort?: string;
}

export type IGetCustomersResponse = IApiListResponse<ICustomerListItem>;

export interface ICustomerNote {
  _id: string;
  customerId: string;
  authorId: { _id: string; name: string; role: string } | string;
  text: string;
  createdAt: string;
}

export interface ICustomerSummary {
  customerType: 'BUSINESS' | 'RESIDENTIAL';
  area: string | null;
  billing: { label: string; until?: string } | null;
  contractStatus: TContractStatus;
  paymentStatus: TPaymentStatus;
  overdueAmount: number;
  pools: number;
  lastVisitAt: string | null;
  openItems: number;
  plan: { name: string; annualPrice: number; renewsAt?: string } | null;
}

export interface ICustomerProperty {
  _id: string;
  customerId: string;
  name: string;
  address: string;
  city?: string;
  postalCode?: string;
  location?: { lat: number; lng: number };
}

export interface ICustomerPool {
  _id: string;
  customerId: string;
  propertyId: string;
  name: string;
  status: string;
  onboardingStatus?: string;
  poolType?: string;
  length?: number;
  width?: number;
  depth?: number;
  maxDepth?: number;
  volumeM3?: number;
  waterType?: string;
  surfaceType?: string;
  shape?: string;
  photos?: string[];
  equipmentNotes?: string;
  maintenanceEndAt?: string;
}

export interface ICustomerContract {
  _id: string;
  number?: string;
  kind: 'INSTALLATION' | 'MAINTENANCE' | string;
  status: string;
  startsAt?: string;
  endsAt?: string;
  lockedPrice?: number;
  planId?: { _id: string; name: string; code: string } | null;
  createdAt: string;
}

export interface ICustomerInvoice {
  _id: string;
  number?: string;
  status: string;
  total: number;
  dueAt?: string;
  createdAt: string;
}

export interface ICustomerQuote {
  _id: string;
  number?: string;
  kind: string;
  category?: string;
  title?: string;
  status: string;
  createdAt: string;
}

export interface ICustomerScheduleEntry {
  _id: string;
  poolId: string;
  frequency?: string;
  weekDay?: number;
  startTime?: string;
  technicianId?: { _id: string; name: string } | null;
  active: boolean;
}

export interface ICustomerVisitReport {
  _id: string;
  status: string;
  durationMinutes?: number;
  ph?: number;
  chlorine?: number;
  flags?: string[];
}

export interface ICustomerVisit {
  _id: string;
  poolId: { _id: string; name: string } | string;
  technicianId?: { _id: string; name: string } | null;
  scheduledAt: string;
  status: string;
  report: ICustomerVisitReport | null;
}

export interface ICustomerDetail {
  customer: {
    _id: string;
    name: string;
    email: string;
    phone?: string;
    accountStatus: TCustomerAccountStatus;
    deletionRequestedAt?: string;
    deletedAt?: string;
    emailVerified: boolean;
    createdAt: string;
    preferredLocale?: string;
  };
  summary: ICustomerSummary;
  properties: ICustomerProperty[];
  pools: ICustomerPool[];
  contracts: ICustomerContract[];
  invoices: ICustomerInvoice[];
  quotes: ICustomerQuote[];
  schedules: ICustomerScheduleEntry[];
  visits: ICustomerVisit[];
  notes: ICustomerNote[];
}

export type ICustomerDetailResponse = IApiResponse<ICustomerDetail>;

export type ICustomerNotesResponse = IApiListResponse<ICustomerNote>;

export type ICreateCustomerNoteResponse = IApiResponse<ICustomerNote>;

export interface IGlobalSearchResult {
  customers: Array<{ _id: string; name: string; email: string; phone?: string; accountStatus: string }>;
  pools: Array<{ _id: string; name: string; customerId: { _id: string; name: string } | null; status: string }>;
  technicians: Array<{ _id: string; name: string; email: string; phone?: string }>;
  equipment: Array<{ _id: string; poolId: string; type: string; brand?: string; model?: string; serialNumber?: string }>;
}

export type IGlobalSearchResponse = IApiResponse<IGlobalSearchResult>;

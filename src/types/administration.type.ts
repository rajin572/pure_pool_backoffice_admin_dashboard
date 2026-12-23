import { IApiResponse, IApiListResponse } from './api.type';
import { ILabourRatePolicy } from './pricesServices.type';

/* ------------------------------- Dashboard overview ------------------------------- */

export type TAttentionAction = 'VIEW' | 'PRICE' | 'REVIEW' | 'ASSIGN' | 'CHECK';
export type TAttentionResourceType = 'Incident' | 'Quote' | 'Signup' | 'ServiceRequest' | 'PoolCorrection';
export type TAttentionSeverity = 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';

export interface INeedsAttentionItem {
  type: string;
  severity: TAttentionSeverity;
  title: string;
  at: string;
  action: TAttentionAction;
  resourceType: TAttentionResourceType;
  resourceId: string;
}

export interface ITodaysTeamMember {
  technicianId: string;
  profileId: string;
  name: string;
  avatarUrl?: string;
  area?: string;
  working: boolean;
  done: number;
  total: number;
  status: string | null;
  lastUpdateAt?: string | null;
}

/** `GET /dashboard/overview`. */
export interface IOverviewStats {
  date: string;
  customers: number;
  visitsToday: number;
  visitsDone: number;
  openProblems: number;
  quotesToPrice: number;
  newSignups: number;
  unpaidAmount: number;
  technicians: number;
  reportsToCheck: number;
  pendingCharges: number;
  needsAttention: INeedsAttentionItem[];
  todaysTeam: ITodaysTeamMember[];
}

export type IGetOverviewResponse = IApiResponse<IOverviewStats>;

/** `GET /dashboard/navigation-counts` — sidebar badge counts. No `messages` key. */
export interface INavigationCounts {
  emergency: number;
  requests: number;
  quotes: number;
  signups: number;
  visitReports: number;
  invoices: number;
  contracts: number;
}

export type IGetNavigationCountsResponse = IApiResponse<INavigationCounts>;

/* ------------------------------- Business policies (`services/shared/policy.js`) ------------------------------- */

export interface IRepairBillingPolicy {
  clientApproved?: boolean;
  depositThresholdEUR?: number;
  depositPercentage?: number;
  signatureThresholdEUR?: number;
  version?: string | number;
}

export type TExtraVisitType = 'EXTRA' | 'EMERGENCY' | 'REPAIR' | 'INSPECTION';

export interface IComplimentaryExtraVisitPolicy {
  clientApproved?: boolean;
  enabled?: boolean;
  scope?: 'PER_POOL_PER_CONTRACT_YEAR';
  freeVisitsPerYear?: number;
  visitTypes?: TExtraVisitType[];
  autoApplyOnCompletion?: boolean;
}

export interface IChemicalAllowance {
  quantity: number;
  unit: string;
}

export interface IChemicalAllowancePolicy {
  clientApproved?: boolean;
  allowanceFormulaConfirmed?: boolean;
  enabled?: boolean;
  chargeExcessToCustomer?: boolean;
  referenceVolumeM3?: number;
  toleranceMultiplier?: number;
  allowances?: Record<string, IChemicalAllowance>;
}

export type TPoolCorrectionReviewField =
  | 'poolType' | 'shape' | 'volumeM3' | 'length' | 'width' | 'depth' | 'maxDepth' | 'waterType' | 'surfaceType' | 'address';

export interface ICommercialPoolCorrectionPolicy {
  clientApproved?: boolean;
  reviewFields?: TPoolCorrectionReviewField[];
  allowPriceAdjustment?: boolean;
}

export interface IReportFlagPolicy {
  minPhotosEach?: number;
  shortVisitMinutes?: number;
  flagIdenticalReadings?: boolean;
}

export interface IQuoteDefaultsPolicy {
  validDays?: number;
  taxRate?: number;
  minTechnicianPhotos?: number;
}

export interface IInvoiceDefaultsPolicy {
  dueDays?: number;
  taxRate?: number;
}

export interface IContractDefaultsPolicy {
  renewalReminderDays?: number;
  endingSoonDays?: number;
}

/** Issuer block printed on every PDF. */
export interface ICompanyProfile {
  name?: string;
  taxId?: string;
  address?: string;
  email?: string;
  phone?: string;
  website?: string;
}

/** "Tarifas por visita" on every plan's terms page (net of VAT). */
export interface IVisitTariffs {
  ordinaryVisitEUR: number;
  emergencyInHoursEUR: number;
}

/** Prices and services > Costs: the lowest margin to keep (for "maximum discount"). */
export interface ICostPolicy {
  minMarginPercent: number;
}

/** Warranty of the machines sold with a plan, counted from the installation day. */
export interface IWarrantyPolicy {
  years: number;
}

/** A plan paid in instalments: `firstPercent` at signing, the rest in equal payments every `intervalMonths`. */
export interface IInstalmentPolicy {
  count: number;
  firstPercent: number;
  intervalMonths: number;
  issueDaysBefore: number;
}

/** `GET /settings/policies` data / `GET /settings` meta.effectivePolicies — every key merged over its defaults. */
export interface IAllPolicies {
  repairBillingPolicy: IRepairBillingPolicy;
  complimentaryExtraVisitPolicy: IComplimentaryExtraVisitPolicy;
  chemicalAllowancePolicy: IChemicalAllowancePolicy;
  commercialPoolCorrectionPolicy: ICommercialPoolCorrectionPolicy;
  reportFlagPolicy: IReportFlagPolicy;
  labourRate: ILabourRatePolicy;
  quoteDefaults: IQuoteDefaultsPolicy;
  invoiceDefaults: IInvoiceDefaultsPolicy;
  contractDefaults: IContractDefaultsPolicy;
  companyProfile: ICompanyProfile;
  visitTariffs?: IVisitTariffs;
  costPolicy?: ICostPolicy;
  warrantyPolicy?: IWarrantyPolicy;
  instalmentPolicy?: IInstalmentPolicy;
}

export type TPolicyKey = keyof IAllPolicies;

/** Policy keys only ADMIN may change (`COMMERCIAL_POLICY_KEYS`); others are `office`-editable. */
export const COMMERCIAL_POLICY_KEYS: TPolicyKey[] = [
  'repairBillingPolicy',
  'complimentaryExtraVisitPolicy',
  'chemicalAllowancePolicy',
  'commercialPoolCorrectionPolicy',
  'companyProfile',
  'visitTariffs',
  'costPolicy',
  'warrantyPolicy',
  'instalmentPolicy',
];

/* ------------------------------- Settings (raw store) ------------------------------- */

export interface ISetting {
  _id: string;
  key: string;
  value: Record<string, unknown>;
  updatedBy?: string | null;
  createdAt: string;
  updatedAt: string;
}

/** `GET /settings` — raw stored overrides only (missing keys use defaults; see `meta.effectivePolicies`). */
export interface IGetSettingsResponse {
  success: true;
  data: ISetting[];
  meta: { effectivePolicies: IAllPolicies };
}

export interface IUpdateSettingBody {
  value: Record<string, unknown>;
}

export type IUpdateSettingResponse = IApiResponse<ISetting>;

/* ------------------------------- Audit logs ------------------------------- */

export interface IAuditLogEntry {
  _id: string;
  actorId: string | null;
  action: string;
  entity: string;
  entityId: string;
  before: Record<string, unknown>;
  after: Record<string, unknown>;
  metadata: Record<string, unknown>;
  createdAt: string;
  updatedAt: string;
}

export interface IGetAuditLogsParams {
  [key: string]: string | number | undefined;
  entity?: string;
  entityId?: string;
  page?: number;
  limit?: number;
}

export type IGetAuditLogsResponse = IApiListResponse<IAuditLogEntry>;

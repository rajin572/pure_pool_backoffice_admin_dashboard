import { IApiResponse } from './api.type';
import type { TPaymentPlan } from './quotes.type';

export type TContractKind = 'INSTALLATION' | 'RENEWAL' | 'OTHER';
export type TContractRecordStatus = 'DRAFT' | 'AWAITING_SIGNATURE' | 'SIGNED' | 'ACTIVE' | 'EXPIRED' | 'CANCELLED';
export type TContractDisplayStatus = TContractRecordStatus | 'ENDING_SOON';

/** Invoice of one instalment, as populated on `GET /contracts/:id`. */
export interface IContractInstalmentInvoice {
  _id: string;
  number?: string;
  status: 'DRAFT' | 'ISSUED' | 'PAID' | 'VOID';
  total: number;
  dueAt?: string;
  paidAt?: string;
}

/** One payment of a contract paid in instalments. `amount` includes VAT, `net` excludes it. */
export interface IContractInstalment {
  number: number;
  percent: number;
  amount: number;
  net: number;
  /** Payment 1 is invoiced at signing; due dates of the others are set when payment 1 is paid. */
  dueAt?: string;
  invoiceId?: IContractInstalmentInvoice | string | null;
  issuedAt?: string;
}

export interface IContract {
  _id: string;
  number?: string;
  customerId: { _id: string; name: string; email?: string; phone?: string } | string;
  poolId: { _id: string; name: string } | string;
  quoteId?: string;
  planId: { _id: string; name: string; annualPrice: number; visitsPerYear: number; inclusions?: string[] } | string | null;
  kind: TContractKind;
  status: TContractRecordStatus;
  displayStatus: TContractDisplayStatus;
  lockedPrice: number;
  paymentPlan?: TPaymentPlan;
  instalments?: IContractInstalment[];
  currency: string;
  signedBy?: string;
  expectedSignerName?: string;
  signerName?: string;
  signerTitle?: string;
  notes?: string;
  signedAt?: string;
  startsAt?: string;
  endsAt?: string;
  installationCompletedAt?: string;
  visitsIncluded?: number;
  invoiceId?: { _id: string; number?: string; status: string; total: number; dueAt?: string } | string | null;
  billingCycle: 'ONE_TIME' | 'ANNUAL';
  daysLeft: number | null;
  createdAt: string;
}

export interface IGetContractsParams {
  status?: TContractRecordStatus;
  tab?: 'active' | 'ending-soon' | 'expired';
  customerId?: string;
  page?: number;
  limit?: number;
}

export interface IContractsMeta {
  counts: { active: number; endingSoon: number; expired: number };
}

export interface IGetContractsResponse {
  success: true;
  data: IContract[];
  meta: IContractsMeta;
}

export type IContractDetailResponse = IApiResponse<IContract>;

export interface ICreateContractPayload {
  customerId: string;
  poolId: string;
  planId: string;
  paymentPlan?: TPaymentPlan;
  kind?: TContractKind;
  annualValue?: number;
  visitsIncluded?: number;
  startsAt?: string;
  endsAt?: string;
  signerName?: string;
  signerTitle?: string;
  notes?: string;
}

export type ICreateContractResponse = IApiResponse<IContract>;

export interface IUpdateContractBody {
  startsAt?: string;
  endsAt?: string;
  notes?: string;
  signerTitle?: string;
  expectedSignerName?: string;
  visitsIncluded?: number;
}

export type IUpdateContractResponse = IApiResponse<IContract>;

export interface ICreateRenewalPayload {
  previousContractId: string;
  planId?: string;
  paymentPlan?: TPaymentPlan;
  total: number;
  visitsIncluded?: number;
  terms?: string;
}

export type ICreateRenewalResponse = IApiResponse<IContract>;

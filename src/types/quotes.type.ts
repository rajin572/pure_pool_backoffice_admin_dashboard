import { IApiResponse, IApiListResponse } from './api.type';

export type TQuoteKind = 'INSTALLATION' | 'REPAIR' | 'EXTRA' | 'OTHER';
/** Readable name of a quote kind (for quotes without a title). */
export const QUOTE_KIND_LABEL: Record<TQuoteKind, string> = {
  INSTALLATION: 'Plan and installation',
  REPAIR: 'Repair',
  EXTRA: 'Extra service',
  OTHER: 'Other service',
};
export type TQuoteStatus = 'TO_PRICE' | 'DRAFT' | 'SENT' | 'ACCEPTED' | 'DECLINED' | 'EXPIRED' | 'CANCELLED';
export type TQuoteCustomerStatus = 'PREPARING' | 'PENDING' | 'ACCEPTED' | 'PAST';

/** Paid at once, or split (a plan quote or contract only): the first payment at signing, then monthly. */
export type TPaymentPlan = 'SINGLE' | 'INSTALMENTS';

/** One payment of a plan paid in instalments. `amount` includes VAT, `net` excludes it. */
export interface IInstalment {
  number: number;
  percent: number;
  amount: number;
  net: number;
}

export interface IQuoteLineItem {
  description: string;
  details?: string;
  quantity: number;
  unitPrice: number;
  /** Line discount: percent, and the amount it takes off (`total` is after the discount). */
  discountPercent?: number;
  discount?: number;
  /** Set when the line was added from the price list (used by Prices and services > Costs). */
  catalogItemId?: string;
  total: number;
}

export interface IQuote {
  _id: string;
  number?: string;
  customerId: { _id: string; name: string; email?: string; phone?: string } | string;
  poolId: { _id: string; name: string } | string;
  createdBy?: { _id: string; name: string; role: string } | string;
  kind: TQuoteKind;
  status: TQuoteStatus;
  customerStatus: TQuoteCustomerStatus;
  category?: string;
  title?: string;
  affectedEquipment?: string;
  replacementPart?: string;
  partQuantity?: number;
  labourHours?: number;
  urgency?: 'CAN_WAIT' | 'DO_SOON' | 'DOING_NOW';
  photos: string[];
  customerNote?: string;
  officeNote?: string;
  items: IQuoteLineItem[];
  subtotal?: number;
  taxRate?: number;
  taxAmount?: number;
  total?: number;
  paymentPlan?: TPaymentPlan;
  instalments?: IInstalment[];
  currency: string;
  validUntil?: string;
  proposedStartAt?: string;
  preferredStartTime?: string;
  sentAt?: string;
  lastReminderAt?: string;
  reminderCount: number;
  viewedAt?: string;
  acceptedAt?: string;
  /** What the customer agreed to. `terms` only when they ticked the terms and conditions box. */
  acceptedSnapshot?: { terms?: { version: string; acceptedAt: string } };
  declinedAt?: string;
  declineReason?: string;
  declineNote?: string;
  cancelledAt?: string;
  cancelReason?: string;
  message?: string;
  signatureRequired: boolean;
  repairBillingStatus: string;
  contractId?: string;
  invoiceId?: string;
  /** Populated on `GET /quotes/:id`; an id on list rows. */
  planId?: { _id: string; name: string; annualPrice?: number } | string;
  revision: number;
  daysLeft: number | null;
  waitingDays: number;
  createdAt: string;
  technician?: { id: string; name: string; avatarUrl?: string; jobTitle?: string; area?: string } | null;
}

export interface IGetQuotesParams {
  status?: TQuoteStatus;
  kind?: string;
  customerId?: string;
  poolId?: string;
  page?: number;
  limit?: number;
}

export type IGetQuotesResponse = IApiListResponse<IQuote>;
export type IQuoteDetailResponse = IApiResponse<IQuote>;

export interface IPriceQuoteBody {
  items: {
    description: string;
    details?: string;
    quantity: number;
    unitPrice: number;
    discountPercent?: number;
    catalogItemId?: string;
  }[];
  taxRate?: number;
  validForDays?: number;
  proposedStartAt?: string;
  preferredStartTime?: string;
  message?: string;
  planId?: string;
  /** INSTALMENTS only for a plan (INSTALLATION) quote. */
  paymentPlan?: TPaymentPlan;
  title?: string;
  send?: boolean;
}

export type IPriceQuoteResponse = IApiResponse<IQuote>;
export type ISendQuoteResponse = IApiResponse<IQuote>;
export type IRemindQuoteResponse = IApiResponse<{ quote: IQuote; emailed: boolean }>;
export type IReviseQuoteResponse = IApiResponse<IQuote>;
export type ICancelQuoteResponse = IApiResponse<IQuote>;

export interface IIssueRepairBalanceBody {
  repairVisitId: string;
}
export type IIssueRepairBalanceResponse = IApiResponse<{ _id: string; number?: string; total: number }>;

/** `POST /quotes` from the office ("New quote"): a quote for any service, priced next. */
export interface ICreateQuoteBody {
  poolId: string;
  kind: TQuoteKind;
  title?: string;
}
export type ICreateQuoteResponse = IApiResponse<IQuote>;

/** `POST /quotes/:id/share`: the link the customer opens from WhatsApp. */
export type IShareQuoteResponse = IApiResponse<{ url: string; customerName?: string; customerPhone?: string }>;

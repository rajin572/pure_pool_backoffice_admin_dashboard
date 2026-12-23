import { IApiResponse, IApiListResponse } from './api.type';

export type InvoiceKind =
  | 'INSTALLATION'
  | 'REPAIR'
  | 'REPAIR_DEPOSIT'
  | 'REPAIR_BALANCE'
  | 'EXTRA'
  | 'RENEWAL'
  | 'INSTALMENT'
  | 'MANUAL';

export type InvoiceStatus = 'DRAFT' | 'ISSUED' | 'PAID' | 'VOID';
export type InvoiceDisplayStatus = 'DRAFT' | 'WAITING' | 'OVERDUE' | 'PAID' | 'VOID';
export type InvoiceWhatFor = 'YEARLY_PLAN' | 'REPAIR' | 'EXTRA_WORK';

export interface IInvoiceLineItem {
  description: string;
  details?: string;
  quantity: number;
  unitPrice: number;
  total: number;
}

export interface IInvoiceEvent {
  type: 'ISSUED' | 'VIEWED' | 'REMINDER_SENT' | 'PAID' | 'VOIDED';
  at: string;
  by?: { _id: string; name: string; role: string } | string | null;
  note?: string;
}

export interface IInvoicePayment {
  provider: 'STRIPE' | 'MANUAL';
  amount: number;
  currency: string;
  receivedAt?: string;
}

export interface IInvoice {
  _id: string;
  number: string;
  customerId: { _id: string; name: string; email: string; phone?: string } | string;
  poolId: { _id: string; name: string } | string | null;
  contractId?: string | null;
  quoteId?: string | null;
  pendingChargeId?: string | null;
  kind: InvoiceKind;
  /** Payment n of N of a plan paid in instalments (also on the first payment's INSTALLATION / RENEWAL invoice). */
  instalmentNumber?: number;
  instalmentCount?: number;
  whatFor: InvoiceWhatFor;
  status: InvoiceStatus;
  displayStatus: InvoiceDisplayStatus;
  daysLate: number;
  balanceDue: number;
  lineItems: IInvoiceLineItem[];
  subtotal: number;
  taxAmount: number;
  total: number;
  paidAmount?: number;
  currency: string;
  issuedAt?: string | null;
  dueAt?: string | null;
  paidAt?: string | null;
  viewedAt?: string | null;
  billingCycle: 'ONE_TIME' | 'ANNUAL' | 'MONTHLY';
  notes?: string;
  events: IInvoiceEvent[];
  payments?: IInvoicePayment[];
}

export interface IGetInvoicesParams {
  page?: number;
  limit?: number;
  customerId?: string;
  status?: InvoiceStatus;
  tab?: 'paid' | 'waiting' | 'overdue' | 'outstanding';
  kind?: string;
  sort?: 'newest' | 'oldest' | 'amount-desc' | 'amount-asc';
}

export interface IInvoiceListCounts {
  all: number;
  paid: number;
  waiting: number;
  overdue: number;
  outstanding: number;
}

export type IGetInvoicesResponse = IApiListResponse<IInvoice> & {
  meta: IApiListResponse<IInvoice>['meta'] & { counts: IInvoiceListCounts };
};

export type IInvoiceDetailResponse = IApiResponse<IInvoice>;

export interface IInvoiceSummary {
  totalOwed: number;
  owedOver30Days: number;
  collectedThisMonth: number;
  paymentRatePercent: number | null;
  currency: string;
}

export type IGetInvoiceSummaryResponse = IApiResponse<IInvoiceSummary>;
export type IGetNextInvoiceNumberResponse = IApiResponse<{ number: string }>;

export interface ICreateInvoiceLineItemInput {
  description: string;
  details?: string;
  quantity: number;
  unitPrice: number;
}

export interface ICreateInvoicePayload {
  customerId: string;
  poolId?: string;
  kind?: InvoiceKind;
  status?: 'DRAFT' | 'ISSUED';
  items: ICreateInvoiceLineItemInput[];
  taxRate?: number;
  dueAt?: string;
  issuedAt?: string;
  billingCycle?: 'ONE_TIME' | 'ANNUAL' | 'MONTHLY';
  notes?: string;
}

export type ICreateInvoiceResponse = IApiResponse<IInvoice>;

export interface IVoidInvoiceBody {
  reason?: string;
}

/* --------------------------- Pending charges --------------------------- */

export type PendingChargeKind = 'CHEMICAL_EXCESS' | 'EXTRA_VISIT' | 'SERVICE' | 'OTHER';
export type PendingChargeStatus =
  | 'PENDING_REVIEW'
  | 'APPROVED_FOR_QUOTE'
  | 'WAIVED'
  | 'QUOTED'
  | 'INVOICED';

export interface IPendingCharge {
  _id: string;
  poolId: { _id: string; name: string; customerId: { _id: string; name: string } | null } | string;
  visitId?: { _id: string; scheduledAt: string; type: string; technicianId?: { _id: string; name: string } | null } | string | null;
  /** Charges added by the office: the customer's service request they bill (populated in the list). */
  requestId?: { _id: string; number?: string; kind?: string; description?: string; status?: string } | string | null;
  description?: string;
  unitPrice?: number;
  catalogItemId?: string | null;
  reportId?: string | null;
  contractId?: string | null;
  kind: PendingChargeKind;
  status: PendingChargeStatus;
  quantity?: number;
  amount?: number;
  allowance?: number;
  unit?: string;
  reason?: string;
  evidence?: string[];
  reviewedBy?: string;
  reviewedAt?: string;
  quoteId?: string | null;
  invoiceId?: string | null;
  notes?: string;
  createdAt: string;
}

export interface IGetPendingChargesParams {
  status?: PendingChargeStatus;
  kind?: PendingChargeKind;
  requestId?: string;
  visitId?: string;
}

/** `POST /pending-charges` (`workflow-validation.js` `createCharge`): a charge the office adds by hand. */
export interface ICreatePendingChargeBody {
  poolId?: string;
  requestId?: string;
  visitId?: string;
  description: string;
  quantity?: number;
  unitPrice: number;
  catalogItemId?: string;
  notes?: string;
  invoiceNow?: boolean;
}

export type ICreatePendingChargeResponse = IApiResponse<IPendingCharge & { invoice?: IInvoice }>;

export type IGetPendingChargesResponse = IApiResponse<IPendingCharge[]>;

export interface IReviewPendingChargeBody {
  approve: boolean;
  amount?: number;
  notes?: string;
  taxRate?: number;
  description?: string;
}

export type IReviewPendingChargeResponse = IApiResponse<
  IPendingCharge & { invoice?: IInvoice }
>;

export interface IInvoicePendingChargeBody {
  amount?: number;
  taxRate?: number;
  description?: string;
}

export type IInvoicePendingChargeResponse = IApiResponse<IInvoice>;

// Extra visit allowance types (IExtraVisitEntitlement, IGetExtraVisitEntitlementsResponse)
// live in pool.type.ts — the only consumer is the Customer Pools tab.

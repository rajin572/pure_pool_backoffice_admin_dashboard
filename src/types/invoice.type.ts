export type InvoiceStatus = 'Overdue' | 'Waiting' | 'Paid';

export interface IInvoiceLineItem {
  id: string;
  description: string;
  quantity: string | number;
  unitPrice: string;
  total: string;
}

export interface IPaymentHistoryItem {
  id: string;
  title: string;
  date: string;
  actor: string;
  type: 'sent' | 'viewed' | 'reminder' | 'payment_received';
}

export interface IInvoiceItem {
  id: string;
  invoiceNumber: string;
  customer: string;
  customerId?: string | number;
  whatFor: string;
  sentDate: string;
  dueDate: string;
  amount: string;
  amountValue?: number;
  daysLate: string;
  status: InvoiceStatus;
  lineItems?: IInvoiceLineItem[];
  paymentHistory?: IPaymentHistoryItem[];
  notes?: string;
}

export interface IInvoiceStats {
  totalOwed: string;
  owedOver30Days: string;
  collectedThisMonth: string;
  paymentRate: string;
}

export interface IGetInvoicesResponse {
  success: boolean;
  statusCode: number;
  message: string;
  data: {
    data: IInvoiceItem[];
    stats: IInvoiceStats;
    meta: {
      page: number;
      limit: number;
      total: number;
    };
  };
}

export interface IInvoiceDetailResponse {
  success: boolean;
  statusCode: number;
  message: string;
  data: IInvoiceItem;
}

export interface ICreateInvoicePayload {
  invoiceNumber?: string;
  customerId?: string | number;
  customer: string;
  whatFor: string;
  sentDate: string;
  dueDate: string;
  amount: string;
  status?: InvoiceStatus;
  lineItems?: Array<{
    description: string;
    quantity: string | number;
    unitPrice: string;
    total: string;
  }>;
  notes?: string;
}

export interface IUpdateInvoicePayload extends Partial<ICreateInvoicePayload> {
  id: string;
}

export interface ISendReminderPayload {
  id: string;
  recipientEmail?: string;
  message?: string;
}


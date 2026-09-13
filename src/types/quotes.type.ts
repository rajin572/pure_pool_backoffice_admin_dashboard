export type IQuoteStatus = 'To price' | 'Sent to customer' | 'Accepted' | 'Turned down';

export interface IQuotePhoto {
  bg: string;
  label: string;
  url?: string;
}

export interface IQuoteLineItem {
  desc: string;
  qty: string | number;
  price: string | number;
  total?: number;
}

export interface IQuote {
  id: number | string;
  customer: string;
  pool: string;
  what: string;
  reporter: string;
  waiting: string;
  status: IQuoteStatus;
  amount?: string;
  partNeeded?: string;
  howMany?: string | number;
  timeNeeded?: string;
  howUrgent?: string;
  photos?: IQuotePhoto[];
  techNote?: string;
  techMessage?: string;
  customerMessage?: string;
  lines?: IQuoteLineItem[];
  subtotal?: number;
  vat?: number;
  totalAmount?: number;
  validFor?: string;
  canStartOn?: string;
  preferredTime?: string;
  sentDate?: string;
  expiresDate?: string;
  viewedByCustomer?: string;
  reminderSent?: boolean;
}

export interface IGetQuotesResponse {
  success: boolean;
  statusCode: number;
  message: string;
  data: {
    data: IQuote[];
    total: number;
  };
}

export interface IQuoteDetailResponse {
  success: boolean;
  statusCode: number;
  message: string;
  data: IQuote;
}

export interface ICreateQuotePayload {
  customer: string;
  pool: string;
  what: string;
  reporter: string;
  lines: IQuoteLineItem[];
  validFor?: string;
  canStartOn?: string;
  preferredTime?: string;
  customerMessage?: string;
}

export interface IUpdateQuotePayload {
  status?: IQuoteStatus;
  lines?: IQuoteLineItem[];
  amount?: string;
  reminderSent?: boolean;
  validFor?: string;
  canStartOn?: string;
  customerMessage?: string;
}


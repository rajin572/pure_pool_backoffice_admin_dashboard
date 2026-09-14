export type ICustomerType = 'Business' | 'Residential';
export type ICustomerContractStatus = 'Active' | 'Ending soon' | 'Expired';
export type ICustomerPaymentStatus = 'Up to date' | 'Overdue';

export interface ICustomerItem {
  id: string | number;
  name: string;
  initials: string;
  type: ICustomerType;
  poolsCount: number;
  area: string;
  billingPlan: string;
  contractStatus: ICustomerContractStatus;
  paymentStatus: ICustomerPaymentStatus;
  lastVisit: string;
  isBlocked?: boolean;
}

export interface IPoolEquipment {
  id?: string;
  item: string;
  model: string;
  installed: string;
  condition: 'Good' | 'Ageing' | 'Needs replacement' | string;
}

export interface IPoolReading {
  id?: string;
  parameter: string;
  lastReading: string;
  normalRange: string;
  status: 'OK' | 'Warning' | 'Critical' | string;
}

export interface IPoolVisit {
  id?: string;
  date: string;
  technician: string;
  description: string;
}

export interface ICustomerPool {
  id: string;
  name: string;
  status: string;
  dimensions: string;
  waterType: string;
  address: string;
  shape: string;
  size: string;
  lastVisit: string;
  equipmentSummary: string[];
  equipment: IPoolEquipment[];
  readings: IPoolReading[];
  visitsHistory: IPoolVisit[];
}

export interface ICustomerVisit {
  id: string;
  date: string;
  pool: string;
  technician: string;
  duration: string;
  pH: string;
  chlorine: string;
  status: 'Checked' | 'To check' | 'In progress' | string;
}

export interface ICustomerInvoice {
  id: string;
  invoice: string;
  date: string;
  for: string;
  amount: string;
  status: 'Paid' | 'Pending' | 'Overdue' | string;
}

export interface ICustomerQuote {
  id: string;
  quoteNumber: string;
  date: string;
  for: string;
  amount: string;
  status: 'Accepted' | 'Pending' | 'Declined' | string;
}

export interface ICustomerContract {
  id: string;
  reference: string;
  type: string;
  started: string;
  expires: string;
  status: 'Active' | 'Expired' | 'Pending' | string;
}

export interface ICustomerNote {
  id: string;
  content: string;
  author: string;
  createdAt: string;
}

export interface ICustomerContact {
  phone: string;
  email: string;
  address: string;
  language: string;
}

export interface ICustomerBilling {
  plan: string;
  annualPrice: string;
  renews: string;
}

export interface ICustomerAtAGlance {
  pools: number;
  lastVisit: string;
  openItems: number;
  contract: string;
}

export interface ICustomerSchedule {
  id?: string;
  poolId: string;
  poolName: string;
  frequency: 'Every week' | 'Every two weeks' | string;
  dayOfWeek: 'Mon' | 'Tue' | 'Wed' | 'Thu' | 'Fri' | string;
  time: string;
  technicianId: string;
  technicianName: string;
}

export interface ICustomerDetail {
  id: string | number;
  name: string;
  initials: string;
  type: ICustomerType;
  area: string;
  isBlocked?: boolean;
  contact: ICustomerContact;
  billing: ICustomerBilling;
  atAGlance: ICustomerAtAGlance;
  notes: ICustomerNote[];
  schedule?: ICustomerSchedule | null;
  pools: ICustomerPool[];
  visits: ICustomerVisit[];
  invoices: ICustomerInvoice[];
  quotes: ICustomerQuote[];
  contracts: ICustomerContract[];
}

export interface IGetCustomersResponse {
  success: boolean;
  statusCode: number;
  message: string;
  data: {
    data: ICustomerItem[];
    meta: {
      page: number;
      limit: number;
      total: number;
      totalPage: number;
    };
  };
}

export interface ICustomerDetailResponse {
  success: boolean;
  statusCode: number;
  message: string;
  data: ICustomerDetail;
}

export interface ICreateCustomerPayload {
  name: string;
  type: ICustomerType;
  area: string;
  phone: string;
  email: string;
  address: string;
  language?: string;
  billingPlan: string;
  annualPrice?: string;
}

export interface IUpdateCustomerPayload {
  id: string | number;
  name?: string;
  type?: ICustomerType;
  area?: string;
  isBlocked?: boolean;
  contact?: Partial<ICustomerContact>;
  billing?: Partial<ICustomerBilling>;
}

export interface ISetupSchedulePayload {
  customerId: string | number;
  poolId: string;
  frequency: string;
  dayOfWeek: string;
  time: string;
  technicianId: string;
}

export interface ICreateCustomerNotePayload {
  customerId: string | number;
  content: string;
}


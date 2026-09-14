export type VisitReportStatus = 'To check' | 'Approved' | 'Sent back';

export interface IWaterReading {
  label: string; // e.g. 'pH', 'Chlorine', 'Alkalinity', 'Temperature'
  value: string; // e.g. '7.8', '0.2 ppm'
  unit?: string; // e.g. 'ppm', '°C'
  goodFrom: number; // e.g. 7.2
  goodTo: number; // e.g. 7.6
  lastVisitValue: string; // e.g. '7.5'
  change: string; // e.g. '↑ 0.3', '↓ 1.2'
  status: 'high' | 'low' | 'good';
  history: number[]; // Array of last 6 visit values for sparkline
}

export interface IWorkDoneItem {
  task: string;
  completed: boolean;
}

export interface IChemicalAdded {
  name: string;
  amount: string;
}

export interface IPartReplaced {
  name: string;
  amount?: string;
}

export interface IVisitReportItem {
  id: string | number;
  date: string; // e.g. '24/08/2026'
  technician: string; // e.g. 'Carlos Martínez'
  customer: string; // e.g. 'Miramar Hotel'
  customerId?: string | number;
  pool: string; // e.g. 'Main Pool'
  poolId?: string | number;
  duration: string; // e.g. '1h 45m'
  arrivedAt?: string; // e.g. '09:15'
  leftAt?: string; // e.g. '11:00'
  pH: string; // e.g. '7.8'
  chlorine: string; // e.g. '0.2'
  photosCount: number; // e.g. 1
  flag?: string; // e.g. 'Low chlorine, not enough photos'
  status: VisitReportStatus;
  warnings?: string[];
  beforePhoto?: string;
  afterPhoto?: string;
  readings?: IWaterReading[];
  workDone?: IWorkDoneItem[];
  chemicalsAdded?: IChemicalAdded[];
  partsReplaced?: IPartReplaced[];
  customerNote?: string;
  officeNote?: string;
}

export interface IVisitReportDetail extends IVisitReportItem {
  notes?: string;
  sentBackReason?: string[];
  sentBackMessage?: string;
}

export interface IGetVisitReportsResponse {
  success: boolean;
  statusCode: number;
  message: string;
  data: {
    data: IVisitReportItem[];
    meta: {
      page: number;
      limit: number;
      total: number;
    };
  };
}

export interface IVisitReportDetailResponse {
  success: boolean;
  statusCode: number;
  message: string;
  data: IVisitReportDetail;
}

export interface ICreateVisitReportPayload {
  customerId: string | number;
  poolId: string | number;
  technician: string;
  date: string;
  arrivedAt?: string;
  leftAt?: string;
  pH?: string;
  chlorine?: string;
  alkalinity?: string;
  temperature?: string;
  workDone?: string[];
  chemicalsAdded?: Array<{ name: string; amount: string }>;
  customerNote?: string;
  officeNote?: string;
  photos?: string[];
}

export interface IUpdateVisitReportPayload extends Partial<ICreateVisitReportPayload> {
  id: string | number;
  status?: VisitReportStatus;
}

export interface ISendBackVisitReportPayload {
  id: string | number;
  reasons: string[];
  message: string;
}


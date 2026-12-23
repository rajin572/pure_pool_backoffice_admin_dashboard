import { IApiResponse, IApiListResponse } from './api.type';

export type TLeadStatus = 'NEW' | 'CONTACTED' | 'CONVERTED' | 'CLOSED';
export type TLeadKind = 'QUOTE' | 'CONTACT';

/** `GET /leads` row (`Lead` model, `customers.service.js` `leads`). Returned as-is, no populated refs. */
export interface ILead {
  _id: string;
  name: string;
  /** Leads added or imported by the office may have only a phone. */
  email?: string;
  phone?: string;
  kind: TLeadKind;
  status: TLeadStatus;
  /** WEBSITE = public form; MANUAL / IMPORT = entered by the office (absent on old leads = WEBSITE). */
  source?: 'WEBSITE' | 'MANUAL' | 'IMPORT';
  selectedPlanCode?: string;
  poolLocation?: string;
  poolSize?: string;
  message?: string;
  notes?: string;
  assignedTo?: string;
  customerId?: string;
  createdAt: string;
  updatedAt?: string;
}

export interface IGetLeadsParams {
  page?: number;
  limit?: number;
  status?: TLeadStatus;
}

export type IGetLeadsResponse = IApiListResponse<ILead>;

/** `PATCH /leads/:id` body (`workflow-validation.js` `updateLead`); every key optional. */
export interface IUpdateLeadBody {
  status?: TLeadStatus;
  notes?: string;
  assignedTo?: string;
  customerId?: string;
}

export type IUpdateLeadResponse = IApiResponse<ILead>;

/** `POST /leads` body (`workflow-validation.js` `createLead`): name and an email or phone. */
export interface ICreateLeadBody {
  name: string;
  email?: string;
  phone?: string;
  poolLocation?: string;
  poolSize?: string;
  selectedPlanCode?: string;
  message?: string;
  notes?: string;
  status?: TLeadStatus;
}

/** `POST /leads/import` result. `errors[].row` is the spreadsheet row number. */
export interface IImportLeadsResult {
  created: number;
  skipped: number;
  errors: { row: number; message: string }[];
}

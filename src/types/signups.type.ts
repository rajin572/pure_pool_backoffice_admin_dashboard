import { IApiResponse, IApiListResponse } from './api.type';

export type ISignupStatus = 'WAITING' | 'APPROVED' | 'TURNED_DOWN';

/** `Pool` fields relevant to sign-up review, plus `missingFields` computed by the backend. */
export interface ISignupPool {
  _id: string;
  name: string;
  poolType?: string;
  length?: number;
  width?: number;
  depth?: number;
  volumeM3?: number;
  waterType?: string;
  surfaceType?: string;
  shape?: string;
  accessInstructions?: string;
  photos?: string[];
  propertyId?: { _id: string; address: string; city?: string; postalCode?: string } | null;
  missingFields: string[];
}

export type ISignupProgress =
  | 'EMAIL_NOT_VERIFIED'
  | 'POOL_DETAILS_MISSING'
  | 'READY_FOR_REVIEW'
  | 'IN_PROGRESS';

export interface ISignup {
  _id: string;
  customerId: string;
  customer: {
    _id: string;
    name: string;
    email: string;
    phone?: string;
    emailVerified: boolean;
    accountStatus: string;
    createdAt: string;
    preferredLocale?: string;
  } | null;
  pools: ISignupPool[];
  status: ISignupStatus;
  reason?: string;
  reviewedBy?: string;
  reviewedAt?: string;
  submittedAt?: string;
  createdAt: string;
  waitingDays: number;
  missingFieldCount: number;
  progress: ISignupProgress;
  installationQuoteIds?: string[];
}

export interface IGetSignupsParams {
  page?: number;
  limit?: number;
  status?: ISignupStatus;
}

export type IGetSignupsResponse = IApiListResponse<ISignup>;
export type ISignupDetailResponse = IApiResponse<ISignup>;

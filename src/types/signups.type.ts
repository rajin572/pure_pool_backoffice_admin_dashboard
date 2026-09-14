export type ISignupStatus = 'Waiting' | 'Approved' | 'Turned down';

export type IPoolShape =
  | 'Rectangular'
  | 'Square'
  | 'Oval'
  | 'L-shaped'
  | 'Kidney'
  | 'Freeform';

export interface IPoolDetails {
  address: string;
  type: string;
  size?: string;
  dimensions?: string;
  waterType?: string;
  surface?: string;
  shape?: IPoolShape | string;
  access?: string;
}

export interface ISignup {
  id: number | string;
  name: string;
  email: string;
  phone: string;
  signedUpDate: string;
  waitingDays: string;
  emailConfirmed: boolean;
  status: ISignupStatus;
  turnDownReason?: string;
  pool: IPoolDetails;
}

export interface IGetSignupsResponse {
  success: boolean;
  statusCode: number;
  message: string;
  data: {
    data: ISignup[];
    meta: {
      page: number;
      limit: number;
      total: number;
      totalPage: number;
    };
  };
}

export interface ISignupDetailResponse {
  success: boolean;
  statusCode: number;
  message: string;
  data: ISignup;
}

export interface IApproveSignupPayload {
  id: number | string;
}

export interface ITurnDownSignupPayload {
  id: number | string;
  reason: string;
}

export interface IUpdatePoolDetailsPayload {
  id: number | string;
  pool: Partial<IPoolDetails>;
}

export interface IUpdateAccountPayload {
  id: number | string;
  name?: string;
  email?: string;
  phone?: string;
}


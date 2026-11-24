import { IApiResponse } from './api.type';

export type TStaffRole = 'ADMIN' | 'MANAGER' | 'BACK_OFFICE';
export type TStaffAccountStatus = 'PENDING_REVIEW' | 'APPROVED' | 'REJECTED' | 'SUSPENDED';

/** `GET /staff` row (`auth.service.js` `listStaff`). No pagination — one short list. */
export interface IStaffMember {
  _id: string;
  name: string;
  email: string;
  phone?: string;
  role: TStaffRole;
  accountStatus: TStaffAccountStatus;
  lastLoginAt?: string;
  avatarUrl?: string;
}

export type IGetStaffListResponse = IApiResponse<IStaffMember[]>;

export interface IInviteStaffPayload {
  name: string;
  email: string;
  phone?: string;
  role: 'BACK_OFFICE' | 'MANAGER';
}

export type IInviteStaffResponse = IApiResponse<{ id: string; email: string; role: string }>;

export interface IUpdateStaffBody {
  name?: string;
  phone?: string;
  role?: 'BACK_OFFICE' | 'MANAGER';
  accountStatus?: 'APPROVED' | 'SUSPENDED';
}

export type IUpdateStaffResponse = IApiResponse<{
  id: string;
  name: string;
  role: TStaffRole;
  accountStatus: TStaffAccountStatus;
}>;

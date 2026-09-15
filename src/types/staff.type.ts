export type StaffRole = 'Manager' | 'Back Office';

export interface IStaffMember {
  _id: string;
  name: string;
  initials: string;
  role: StaffRole;
  email: string;
  phone: string;
  createdAt?: string;
  updatedAt?: string;
}

export interface ICreateStaffPayload {
  name: string;
  email: string;
  phone: string;
  role: StaffRole;
}

export interface IUpdateStaffPayload {
  id?: string;
  name?: string;
  email?: string;
  phone?: string;
  role?: StaffRole;
}

export interface IGetStaffListResponse {
  success: boolean;
  statusCode: number;
  message: string;
  data: {
    data: IStaffMember[];
    meta?: {
      page: number;
      limit: number;
      total: number;
      totalPage: number;
    };
  };
}

export interface IStaffDetailResponse {
  success: boolean;
  statusCode: number;
  message: string;
  data: IStaffMember;
}


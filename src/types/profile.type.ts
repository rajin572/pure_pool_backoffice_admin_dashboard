export interface IUserProfile {
  _id: string;
  name: string;
  email: string;
  role: string;
  phone: string;
  avatar?: string;
  initials?: string;
}

export interface IUpdateProfilePayload {
  name?: string;
  email?: string;
  phone?: string;
  avatar?: File | string;
}

export interface IChangePasswordPayload {
  currentPassword: string;
  newPassword: string;
  confirmPassword: string;
}

export interface IGetProfileResponse {
  success: boolean;
  statusCode: number;
  message: string;
  data: IUserProfile;
}

export interface IUpdateProfileResponse {
  success: boolean;
  statusCode: number;
  message: string;
  data: IUserProfile;
}

export interface IChangePasswordResponse {
  success: boolean;
  statusCode: number;
  message: string;
  data?: null;
}


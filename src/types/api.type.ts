// Response envelope of the Pure Pool backend (see project-docs/04-architecture/system-architecture.md).

export interface IListMeta {
  page: number;
  limit: number;
  total: number;
  /** Tab totals on some lists (invoices, quotes, incidents, …). */
  counts?: Record<string, number>;
}

export interface IApiResponse<T> {
  success: true;
  data: T;
  meta?: IListMeta;
}

export interface IApiListResponse<T> {
  success: true;
  data: T[];
  meta: IListMeta;
}

export interface IApiErrorBody {
  success: false;
  error: {
    code?: string;
    message: string;
  };
}

export interface IAuthTokens {
  accessToken: string;
  refreshToken: string;
  tokenType?: "Bearer";
}

export type TUserRole = "ADMIN" | "MANAGER" | "BACK_OFFICE" | "TECHNICIAN" | "CUSTOMER";

/** `GET /auth/me` (Postman "Get My Profile"). Roles and statuses are upper-case. */
export interface ISessionUser {
  id: string;
  name: string;
  email: string;
  phone?: string;
  role: TUserRole;
  accountStatus: string;
  emailVerified: boolean;
  preferredLocale?: string;
  avatarUrl?: string;
  notificationPreferences?: Record<string, boolean>;
}

/** `POST /uploads` result item. `url` is absolute (Cloudinary) or `/uploads/…` (local storage). */
export interface IUploadedFile {
  url: string;
  mimeType: string;
  size: number;
}

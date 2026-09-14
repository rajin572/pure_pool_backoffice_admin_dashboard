export interface IJwtPayload {
  userId: string;
  fullName: string;
  email: string;
  role: string;
  profileImage?: string;
  phone?: string;
  exp?: number;
  iat?: number;
}


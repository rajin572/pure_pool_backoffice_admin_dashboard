// "My Profile" requests (Postman folder "User"). The profile itself is `ISessionUser` (GET /auth/me).

/** `PATCH /auth/me`: only what changed is sent. */
export interface IUpdateProfilePayload {
  name?: string;
  phone?: string;
  /** URL returned by `POST /uploads`. */
  avatarUrl?: string;
}

/** `POST /auth/change-password`. */
export interface IChangePasswordPayload {
  currentPassword: string;
  newPassword: string;
}

import Cookies from "js-cookie";
import type { IJwtPayload, ISessionUser, TUserRole } from "@/types";

/** Roles allowed into the Back Office: staff accounts (owner decision 2026-12-01; managers/back office accept an emailed invitation). */
export const STAFF_ROLES: TUserRole[] = ["ADMIN", "MANAGER", "BACK_OFFICE"];

export const isStaffRole = (role?: string | null) => !!role && STAFF_ROLES.includes(role as TUserRole);

/** Readable label for a role (API roles are upper-case). */
export const roleLabel = (role?: string | null) =>
  role ? role.toLowerCase().replace(/_/g, " ").replace(/\b\w/g, (c) => c.toUpperCase()) : "";

/** Map the session user to the older IJwtPayload shape the sidebar components still use. */
export const toSidebarUser = (user: ISessionUser | null): IJwtPayload | null =>
  user
    ? {
        userId: user.id,
        fullName: user.name,
        email: user.email,
        role: roleLabel(user.role),
        phone: user.phone,
        profileImage: user.avatarUrl,
      }
    : null;

// Forgot-password state: short-lived cookies (15 min = backend code/reset-token lifetime),
// never localStorage/sessionStorage or the URL. A reload keeps the step.
const RESET_EMAIL_COOKIE = "pure_pool_backoffice_admin_resetEmail";
const RESET_TOKEN_COOKIE = "pure_pool_backoffice_admin_resetToken";
const resetCookieOptions = (): Cookies.CookieAttributes => ({
  path: "/",
  sameSite: "strict",
  secure: window.location.protocol === "https:",
  expires: 15 / (24 * 60),
});
export const resetFlow = {
  getEmail: () => Cookies.get(RESET_EMAIL_COOKIE) ?? null,
  setEmail: (email: string) => Cookies.set(RESET_EMAIL_COOKIE, email, resetCookieOptions()),
  getToken: () => Cookies.get(RESET_TOKEN_COOKIE) ?? null,
  setToken: (token: string) => Cookies.set(RESET_TOKEN_COOKIE, token, resetCookieOptions()),
  clear: () => {
    Cookies.remove(RESET_EMAIL_COOKIE, { path: "/" });
    Cookies.remove(RESET_TOKEN_COOKIE, { path: "/" });
  },
};

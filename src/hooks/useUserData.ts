import { useAppSelector } from "@/redux/hooks";
import { selectUser } from "@/redux/features/auth/authSlice";
import { useGetMeQuery } from "@/redux/features/auth/authApi";
import { hasSession } from "@/utils/authStorage";
import { toSidebarUser } from "@/utils/session";
import type { IJwtPayload } from "../types";

/**
 * The signed-in staff member, in the shape the sidebar components use.
 * Reads the GET /auth/me result (shared with ProtectedRoute, so no extra request), falling
 * back to the slice that login fills. Nothing is kept in browser storage.
 * The backend's JWT carries no name or role, so it is not decoded.
 */
const useUserData = (): IJwtPayload | null => {
  const fromLogin = useAppSelector(selectUser);
  const { data } = useGetMeQuery(undefined, { skip: !hasSession() });
  return toSidebarUser(data?.data ?? fromLogin);
};

export default useUserData;

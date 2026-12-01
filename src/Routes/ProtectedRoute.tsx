import { useEffect } from "react";
import { Navigate } from "react-router-dom";
import { toast } from "sonner";
import Loading from "@/Components/ui/CustomUi/Loading";
import { baseApi } from "@/redux/api/baseApi";
import { useGetMeQuery } from "@/redux/features/auth/authApi";
import { clearAuth, setUserInfo } from "@/redux/features/auth/authSlice";
import { useAppDispatch } from "@/redux/hooks";
import { clearAuthTokens, hasSession } from "@/utils/authStorage";
import { isStaffRole } from "@/utils/session";

/** Clears the session (cookies + slice) and sends the user to sign-in. */
function EndSession({ message }: { message?: string }) {
  const dispatch = useAppDispatch();
  useEffect(() => {
    clearAuthTokens();
    dispatch(clearAuth());
    // Drop the cached /auth/me answer too, so the next sign-in starts clean.
    dispatch(baseApi.util.resetApiState());
    if (message) toast.error(message);
  }, [dispatch, message]);
  return <Navigate to="/sign-in" replace />;
}

/**
 * Back Office guard. A token cookie alone isn't trusted: GET /auth/me confirms the
 * session and the role (staff roles, see `utils/session.ts`). A 401 is handled by the
 * base query (silent refresh, or redirect to sign-in when the session is over).
 */
function ProtectedRoute({ children }: { children: React.ReactNode }) {
  const dispatch = useAppDispatch();
  const hasToken = hasSession();
  const { data, error, isLoading, refetch } = useGetMeQuery(undefined, { skip: !hasToken });
  const user = data?.data;

  useEffect(() => {
    if (user && isStaffRole(user.role)) dispatch(setUserInfo(user));
  }, [dispatch, user]);

  if (!hasToken) return <Navigate to="/sign-in" replace />;
  if (isLoading) return <Loading />;

  if (error) {
    const status = "status" in error ? error.status : undefined;
    if (status === 401 || status === 403) return <EndSession />;
    // Backend unreachable or failing: keep the session, let the user retry.
    return (
      <div className="flex min-h-screen flex-col items-center justify-center gap-3 text-base-color">
        <p className="font-semibold">Can&apos;t reach the server right now.</p>
        <button className="text-secondary-color font-semibold underline" onClick={() => refetch()}>
          Try again
        </button>
      </div>
    );
  }

  if (!user) return <Loading />;
  if (!isStaffRole(user.role)) {
    return <EndSession message="This account can't use the Back Office. Sign in with a staff account." />;
  }
  return <>{children}</>;
}

export default ProtectedRoute;

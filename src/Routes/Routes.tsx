import {
  createBrowserRouter,
  RouteObject,
  useNavigate,
  useParams,
  Navigate,
} from "react-router-dom";
import DashboardLayout from "@/Components/Layout/DashboardLayout";
import { routeGenerator } from "@/utils/routesGenerator";
import { adminRoutes } from "./admin.route";
import { useEffect } from "react";
import Loading from "@/Components/ui/CustomUi/Loading";
import SignIn from "@/pages/Auth/SignIn";
import ForgotPassword from "@/pages/Auth/ForgetPassword";
import OTPVerify from "@/pages/Auth/OtpPage";
import UpdatePassword from "@/pages/Auth/UpdatePassword";
import AcceptInvite from "@/pages/Auth/AcceptInvite";
import NotFound from "@/Components/ui/CustomUi/NotFound/NotFound";
// import useUserData from "@/hooks/useUserData";
import ProtectedRoute from "./ProtectedRoute";
import { hasSession } from "@/utils/authStorage";
import ProblemDetailView from "@/pages/TodaysWorks/Emergency/ProblemDetailView";
import QuoteDetailView from "@/pages/TodaysWorks/Quotes/QuoteDetailView";
import RequestDetailView from "@/pages/TodaysWorks/Requests/RequestDetailView";
import SignupDetailView from "@/pages/NewCustomers/Signups/SignupDetailView";
import CustomerDetailView from "@/pages/Customers/CustomerDetailView";
import VisitReportDetailView from "@/pages/VisitReports/VisitReportDetailView";
import TechnicianDetailView from "@/pages/Technicians/TechnicianDetailView";
import InvoiceDetailView from "@/pages/Invoices/InvoiceDetailView";
import ContractDetailView from "@/pages/Contracts/ContractDetailView";
import WarrantyDetailView from "@/pages/Warranty/WarrantyDetailView";

function ContractRedirect() {
  const { id } = useParams();
  return <Navigate to={`/admin/contracts/${id}`} replace />;
}

function InvoiceRedirect() {
  const { id } = useParams();
  return <Navigate to={`/admin/invoices/${id}`} replace />;
}

function TechnicianRedirect() {
  const { id } = useParams();
  return <Navigate to={`/admin/technicians/${id}`} replace />;
}

function VisitReportRedirect() {
  const { id } = useParams();
  return <Navigate to={`/admin/visit-reports/${id}`} replace />;
}

function CustomerRedirect() {
  const { id } = useParams();
  return <Navigate to={`/admin/customers/${id}`} replace />;
}

function QuoteRedirect() {
  const { id } = useParams();
  return <Navigate to={`/admin/quotes/${id}`} replace />;
}

function RequestRedirect() {
  const { id } = useParams();
  return <Navigate to={`/admin/requests/${id}`} replace />;
}

function SignupRedirect() {
  const { id } = useParams();
  return <Navigate to={`/admin/signups/${id}`} replace />;
}

function AuthRedirect() {
  const navigate = useNavigate();

  useEffect(() => {
    // ProtectedRoute verifies the session and role on /admin/*.
    navigate(hasSession() ? "/admin/overview" : "/sign-in", { replace: true });
  }, [navigate]);

  // Optionally display a loading indicator
  return <Loading />;
}

// Define routes with TypeScript types
const router: RouteObject[] = [
  {
    path: "/",
    index: true, // This applies to the exact path "/"
    element: <AuthRedirect />,
  },
  {
    path: "/dashboard",
    index: true, // This applies to the exact path "/"
    element: <AuthRedirect />,
  },
  {
    path: "/admin/dashboard",
    index: true, // This applies to the exact path "/"
    element: <AuthRedirect />,
  },
  {
    path: "/overview",
    index: true, // This applies to the exact path "/"
    element: <AuthRedirect />,
  },
  {
    path: "/admin",
    index: true, // This applies to the exact path "/"
    element: <AuthRedirect />,
  },
  {
    path: "/admin",
    element: (
      <ProtectedRoute>
        <DashboardLayout />
      </ProtectedRoute>
    ),
    children: [
      ...routeGenerator(adminRoutes),
      {
        path: "emergency/:id",
        element: <ProblemDetailView />,
      },
      {
        path: "quotes/:id",
        element: <QuoteDetailView />,
      },
      {
        path: "requests/:id",
        element: <RequestDetailView />,
      },
      {
        path: "signups/:id",
        element: <SignupDetailView />,
      },
      {
        path: "customers/:id",
        element: <CustomerDetailView />,
      },
      {
        path: "visit-reports/:id",
        element: <VisitReportDetailView />,
      },
      {
        path: "technicians/:id",
        element: <TechnicianDetailView />,
      },
      {
        path: "invoices/:id",
        element: <InvoiceDetailView />,
      },
      {
        path: "contracts/:id",
        element: <ContractDetailView />,
      },
      {
        path: "warranty/:id",
        element: <WarrantyDetailView />,
      },
    ],
  },
  {
    path: "/settings-staff",
    element: <Navigate to="/admin/settings-staff" replace />,
  },
  {
    path: "/staff",
    element: <Navigate to="/admin/settings-staff" replace />,
  },
  {
    path: "/settings-prices",
    element: <Navigate to="/admin/settings-prices" replace />,
  },
  {
    path: "/prices",
    element: <Navigate to="/admin/settings-prices" replace />,
  },
  {
    path: "/profile",
    element: <Navigate to="/admin/profile" replace />,
  },
  {
    path: "/messages",
    element: <Navigate to="/admin/messages" replace />,
  },
  {
    path: "/contracts/:id",
    element: <ContractRedirect />,
  },
  {
    path: "/contracts",
    element: <Navigate to="/admin/contracts" replace />,
  },
  {
    path: "/invoices/:id",
    element: <InvoiceRedirect />,
  },
  {
    path: "/invoices",
    element: <Navigate to="/admin/invoices" replace />,
  },
  {
    path: "/technicians/:id",
    element: <TechnicianRedirect />,
  },
  {
    path: "/technicians",
    element: <Navigate to="/admin/technicians" replace />,
  },
  {
    path: "/visit-reports/:id",
    element: <VisitReportRedirect />,
  },
  {
    path: "/visit-reports",
    element: <Navigate to="/admin/visit-reports" replace />,
  },
  {
    path: "/customers/:id",
    element: <CustomerRedirect />,
  },
  {
    path: "/customers",
    element: <Navigate to="/admin/customers" replace />,
  },
  {
    path: "/quotes/:id",
    element: <QuoteRedirect />,
  },
  {
    path: "/quotes",
    element: <Navigate to="/admin/quotes" replace />,
  },
  {
    path: "/requests/:id",
    element: <RequestRedirect />,
  },
  {
    path: "/requests",
    element: <Navigate to="/admin/requests" replace />,
  },
  {
    path: "/signups/:id",
    element: <SignupRedirect />,
  },
  {
    path: "/signups",
    element: <Navigate to="/admin/signups" replace />,
  },
  {
    path: "sign-in",
    element: <SignIn />,
  },
  {
    path: "forgot-password",
    element: <ForgotPassword />,
  },
  {
    path: "forgot-password/otp-verify",
    element: <OTPVerify />,
  },
  {
    path: "update-password",
    element: <UpdatePassword />,
  },
  {
    path: "accept-invite",
    element: <AcceptInvite />,
  },
  // {
  //   path: "password-reset-success",
  //   element: <PasswordResetSuccess />,
  // },
  {
    path: "*", // Catch-all for undefined routes
    element: <NotFound />,
  },
];

// Create the router using createBrowserRouter
const routes = createBrowserRouter(router);

export default routes;

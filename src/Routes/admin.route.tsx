import OverviewPage from "@/pages/Overview/OverviewPage";
import SchedulePage from "@/pages/TodaysWorks/Schedule/SchedulePage";
import RequestsPage from "@/pages/TodaysWorks/Requests/RequestsPage";
import QuotesPage from "@/pages/TodaysWorks/Quotes/QuotesPage";
import SignupsPage from "@/pages/NewCustomers/Signups/SignupsPage";
import CustomersPage from "@/pages/Customers/CustomersPage";
import VisitReportsPage from "@/pages/VisitReports/VisitReportsPage";
import TechniciansPage from "@/pages/Technicians/TechniciansPage";
import InvoicesPage from "@/pages/Invoices/InvoicesPage";

import {
  LayoutDashboard,
  TriangleAlert,
  Calendar,
  Inbox,
  FileText,
  UserPlus,
  Droplets,
  Users,
  ClipboardList,
  Wrench,
  Receipt,
  FileSignature,
  MessageSquare,
  UserCog,
  Building2,
  Tags,
  BarChart3,
} from "lucide-react";

import EmergencyPage from "@/pages/TodaysWorks/Emergency/EmergencyPage";

// Placeholder component for routes that aren't built yet
const PlaceholderPage = ({ title }: { title: string }) => (
  <div className="p-10 flex flex-col items-center justify-center min-h-[50vh] text-center">
    <h1 className="text-2xl font-semibold mb-2 text-base-color">{title}</h1>
    <p className="text-secondbase-color">This page is currently under construction.</p>
  </div>
);

export const adminRoutes = [
  {
    title: "",
    items: [
      {
        title: "Overview",
        url: "overview",
        icon: LayoutDashboard,
        element: <OverviewPage />,
      },
    ],
  },
  {
    title: "Today's Work",
    items: [
      {
        title: "Emergency",
        url: "emergency",
        icon: TriangleAlert,
        element: <EmergencyPage />,
      },
      {
        title: "Schedule",
        url: "schedule",
        icon: Calendar,
        element: <SchedulePage />,
      },
      {
        title: "Requests",
        url: "requests",
        icon: Inbox,
        element: <RequestsPage />,
      },
      {
        title: "Quotes",
        url: "quotes",
        icon: FileText,
        element: <QuotesPage />,
      },
    ],
  },
  {
    title: "New Customers",
    items: [
      {
        title: "Sign-ups",
        url: "signups",
        icon: UserPlus,
        element: <SignupsPage />,
        badge: "6",
      },
      {
        title: "Pool details",
        url: "pool-details",
        icon: Droplets,
        element: <PlaceholderPage title="Pool details" />,
      },
    ],
  },
  {
    title: "Customers",
    items: [
      {
        title: "Customers",
        url: "customers",
        icon: Users,
        element: <CustomersPage />,
      },
      {
        title: "Visit reports",
        url: "visit-reports",
        icon: ClipboardList,
        element: <VisitReportsPage />,
        badge: "12",
      },
    ],
  },
  {
    title: "Team",
    items: [
      {
        title: "Technicians",
        url: "technicians",
        icon: Wrench,
        element: <TechniciansPage />,
      },
    ],
  },
  {
    title: "Money",
    items: [
      {
        title: "Invoices",
        url: "invoices",
        icon: Receipt,
        element: <InvoicesPage />,
        badge: "9",
      },
      {
        title: "Contracts",
        url: "contracts",
        icon: FileSignature,
        element: <PlaceholderPage title="Contracts" />,
      },
    ],
  },
  {
    title: "",
    items: [
      {
        title: "Messages",
        url: "messages",
        icon: MessageSquare,
        element: <PlaceholderPage title="Messages" />,
      },
    ],
  },
  {
    title: "Settings",
    items: [
      {
        title: "Staff",
        url: "settings-staff",
        icon: UserCog,
        element: <PlaceholderPage title="Staff Settings" />,
      },
      {
        title: "Company details",
        url: "settings-company",
        icon: Building2,
        element: <PlaceholderPage title="Company Details" />,
      },
      {
        title: "Prices and services",
        url: "settings-prices",
        icon: Tags,
        element: <PlaceholderPage title="Prices and Services" />,
      },
      {
        title: "Reports",
        url: "settings-reports",
        icon: BarChart3,
        element: <PlaceholderPage title="Reports Settings" />,
      },
    ],
  },
];

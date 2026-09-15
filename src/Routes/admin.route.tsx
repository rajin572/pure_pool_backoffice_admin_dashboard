import OverviewPage from "@/pages/Overview/OverviewPage";
import SchedulePage from "@/pages/TodaysWorks/Schedule/SchedulePage";
import RequestsPage from "@/pages/TodaysWorks/Requests/RequestsPage";
import QuotesPage from "@/pages/TodaysWorks/Quotes/QuotesPage";
import SignupsPage from "@/pages/NewCustomers/Signups/SignupsPage";
import CustomersPage from "@/pages/Customers/CustomersPage";
import VisitReportsPage from "@/pages/VisitReports/VisitReportsPage";
import TechniciansPage from "@/pages/Technicians/TechniciansPage";
import InvoicesPage from "@/pages/Invoices/InvoicesPage";
import ContractsPage from "@/pages/Contracts/ContractsPage";
import MessagesPage from "@/pages/Messages/MessagesPage";
import StaffPage from "@/pages/Staff/StaffPage";
import PricesServicesPage from "@/pages/PricesServices/PricesServicesPage";
import EmergencyPage from "@/pages/TodaysWorks/Emergency/EmergencyPage";

import {
  LayoutGrid,
  TriangleAlert,
  Calendar,
  Inbox,
  FileText,
  UserPlus,
  Users,
  Wrench,
  CreditCard,
  MessageSquare,
  User,
  Tag,
} from "lucide-react";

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
        icon: LayoutGrid,
        element: <OverviewPage />,
      },
    ],
  },
  {
    title: "OPERATIONS",
    items: [
      {
        title: "Emergency",
        url: "emergency",
        icon: TriangleAlert,
        badge: "1",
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
        badge: "7",
        element: <RequestsPage />,
      },
      {
        title: "Quotes",
        url: "quotes",
        icon: FileText,
        badge: "5",
        element: <QuotesPage />,
      },
    ],
  },
  {
    title: "NEW CUSTOMERS",
    items: [
      {
        title: "Sign-ups",
        url: "signups",
        icon: UserPlus,
        badge: "6",
        element: <SignupsPage />,
      },
    ],
  },
  {
    title: "CUSTOMERS",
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
        icon: FileText,
        badge: "12",
        element: <VisitReportsPage />,
      },
    ],
  },
  {
    title: "TEAM",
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
    title: "MONEY",
    dividerBelow: true,
    items: [
      {
        title: "Invoices",
        url: "invoices",
        icon: CreditCard,
        badge: "9",
        element: <InvoicesPage />,
      },
      {
        title: "Contracts",
        url: "contracts",
        icon: FileText,
        badge: "3",
        element: <ContractsPage />,
      },
    ],
  },
  {
    title: "",
    dividerBelow: true,
    items: [
      {
        title: "Messages",
        url: "messages",
        icon: MessageSquare,
        badge: "5",
        element: <MessagesPage />,
      },
    ],
  },
  {
    title: "SETTINGS",
    dividerBelow: true,
    items: [
      {
        title: "Staff",
        url: "settings-staff",
        icon: User,
        element: <StaffPage />,
      },
      {
        title: "Prices and services",
        url: "settings-prices",
        icon: Tag,
        element: <PricesServicesPage />,
      },
    ],
  },
  {
    title: "",
    items: [
      {
        title: "Profile",
        url: "profile",
        icon: User,
        element: <PlaceholderPage title="Profile" />,
      },
    ],
  },
];

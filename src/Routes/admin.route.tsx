import OverviewPage from "@/pages/Overview/OverviewPage";
import SchedulePage from "@/pages/TodaysWorks/Schedule/SchedulePage";
import RequestsPage from "@/pages/TodaysWorks/Requests/RequestsPage";
import QuotesPage from "@/pages/TodaysWorks/Quotes/QuotesPage";
import SignupsPage from "@/pages/NewCustomers/Signups/SignupsPage";
import LeadsPage from "@/pages/NewCustomers/Leads/LeadsPage";
import CustomersPage from "@/pages/Customers/CustomersPage";
import VisitReportsPage from "@/pages/VisitReports/VisitReportsPage";
import PoolCorrectionsPage from "@/pages/PoolCorrections/PoolCorrectionsPage";
import TechniciansPage from "@/pages/Technicians/TechniciansPage";
import InvoicesPage from "@/pages/Invoices/InvoicesPage";
import PendingChargesPage from "@/pages/PendingCharges/PendingChargesPage";
import ContractsPage from "@/pages/Contracts/ContractsPage";
import MessagesPage from "@/pages/Messages/MessagesPage";
import StaffPage from "@/pages/Staff/StaffPage";
import PricesServicesPage from "@/pages/PricesServices/PricesServicesPage";
import EmergencyPage from "@/pages/TodaysWorks/Emergency/EmergencyPage";
import ProfilePage from "@/pages/Profile/ProfilePage";
import AdministrationPage from "@/pages/Administration/AdministrationPage";
import WarrantyPage from "@/pages/Warranty/WarrantyPage";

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
  ClipboardCheck,
  ReceiptText,
  ShieldCheck,
  ShieldAlert,
  Megaphone,
} from "lucide-react";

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
        title: "Warranty",
        url: "warranty",
        icon: ShieldAlert,
        element: <WarrantyPage />,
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
    title: "NEW CUSTOMERS",
    items: [
      {
        title: "Sign-ups",
        url: "signups",
        icon: UserPlus,
        element: <SignupsPage />,
      },
      {
        title: "Leads",
        url: "leads",
        icon: Megaphone,
        element: <LeadsPage />,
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
        element: <VisitReportsPage />,
      },
      {
        title: "Pool corrections",
        url: "pool-corrections",
        icon: ClipboardCheck,
        element: <PoolCorrectionsPage />,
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
        element: <InvoicesPage />,
      },
      {
        title: "Contracts",
        url: "contracts",
        icon: FileText,
        element: <ContractsPage />,
      },
      {
        title: "Pending charges",
        url: "pending-charges",
        icon: ReceiptText,
        element: <PendingChargesPage />,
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
      {
        title: "Administration",
        url: "administration",
        icon: ShieldCheck,
        element: <AdministrationPage />,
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
        element: <ProfilePage />,
      },
    ],
  },
];

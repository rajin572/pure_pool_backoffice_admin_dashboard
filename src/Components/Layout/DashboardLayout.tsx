import { Outlet } from "react-router-dom";
import { SidebarProvider } from "../ui/sidebar";
import { AppSidebar } from "../Shared/app-sidebar";
import Topbar from "./Topbar";
import LiveEmergencyBanner from "./LiveEmergencyBanner";

export default function DashboardLayout() {


  return (
    <SidebarProvider>
      <AppSidebar />
      <main className="w-full min-w-0 relative">
        <div className="p-4 flex items-center justify-between gap-4 border-b w-full bg-background z-10 sticky! top-0">
          <Topbar />
        </div>
        <LiveEmergencyBanner />
        <div className="">
          <Outlet />
        </div>
      </main>
    </SidebarProvider>
  );
}

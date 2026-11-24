import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarHeader,
  SidebarRail,
} from "../ui/sidebar";
import { NavGroup } from "./nav-group";
import { NavUser } from "./nav-user";
import { adminRoutes } from "@/Routes/admin.route";
import { AllImages } from "@/assets/AllImages";
import useUserData from "@/hooks/useUserData";
import { useGetNavigationCountsQuery } from "@/redux/features/overview/overviewApi";
import { withLiveBadges } from "./liveBadges";

export function AppSidebar() {
  // Signed-in staff member (set by login and GET /auth/me).
  const userData = useUserData();
  const { data: countsRes } = useGetNavigationCountsQuery(undefined, { pollingInterval: 30000 });
  const routesWithBadges = withLiveBadges(adminRoutes, countsRes?.data);

  return (
    <Sidebar collapsible="icon" variant="sidebar" className="border-r border-[#E8E8E4] bg-white">
      <SidebarHeader className="p-4 pb-2 overflow-hidden">
        <div className="flex items-center justify-center px-1">
          <img src={AllImages.logo} alt="Pure Pool" className="h-20 w-auto" />
        </div>
      </SidebarHeader>

      <SidebarContent className="gap-0 py-1 overflow-x-hidden">
        {routesWithBadges?.map((props, index) => (
          <NavGroup key={props.title ? props.title : `nav-group-${index}`} {...props} />
        ))}
      </SidebarContent>

      <SidebarFooter className="border-t border-[#E8E8E4] p-2">
        <NavUser user={userData} />
      </SidebarFooter>

      <SidebarRail />
    </Sidebar>
  );
}

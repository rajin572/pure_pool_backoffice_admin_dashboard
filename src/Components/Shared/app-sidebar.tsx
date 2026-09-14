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
import { IJwtPayload } from "@/types";

export function AppSidebar() {
  const user = useUserData();
  const userData: IJwtPayload = user || {
    userId: "1234567890",
    fullName: "Laura García",
    email: "laura.garcia@purepool.com",
    role: "Admin",
    phone: "1234567890",
    profileImage: AllImages.profile,
  };

  return (
    <Sidebar collapsible="icon" variant="sidebar" className="border-r border-[#E8E8E4] bg-white">
      <SidebarHeader className="p-4 pb-2 overflow-hidden">
        <div className="flex items-center justify-center px-1">
          <img src={AllImages.logo} alt="Pure Pool" className="h-20 w-auto" />
        </div>
      </SidebarHeader>

      <SidebarContent className="gap-0 py-1 overflow-x-hidden">
        {adminRoutes?.map((props, index) => (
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

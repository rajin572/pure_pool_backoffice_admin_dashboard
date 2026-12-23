import { type ReactNode } from "react";
import { Term } from '@/lib/translatedTerm';
import { ChevronDown, ChevronRight } from "lucide-react";
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "../ui/collapsible";
import {
  SidebarGroup,
  SidebarGroupLabel,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarMenuSub,
  SidebarMenuSubButton,
  SidebarMenuSubItem,
  useSidebar,
} from "../ui/sidebar";

import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "../ui/dropdown-menu";
import {
  type NavCollapsible,
  type NavItem,
  type NavLink,
  type NavGroup as NavGroupProps,
} from "./types";
import { Link, useLocation } from "react-router-dom";
import { cn } from "@/lib/utils";

export function NavGroup({ title, items, dividerAbove, dividerBelow }: NavGroupProps) {
  const { state, isMobile } = useSidebar();
  const href = useLocation().pathname;

  return (
    <>
      {dividerAbove && <div className="my-2 border-t border-[#E8E8E4] mx-2" />}

      <SidebarGroup className="p-1.5">
        {title ? (
          <Collapsible defaultOpen className="group/collapsible w-full">
            <CollapsibleTrigger asChild>
              <SidebarGroupLabel className="flex w-full items-center justify-between cursor-pointer text-[#8C8E96] hover:text-[#1A1A1E] transition-colors tracking-wider text-[11px] font-semibold uppercase px-3 py-1.5 h-auto">
                <span>{title}</span>
                <ChevronDown className="size-3.5 text-[#9A9CA3] transition-transform duration-200 group-data-[state=closed]/collapsible:-rotate-90" />
              </SidebarGroupLabel>
            </CollapsibleTrigger>
            <CollapsibleContent>
              <SidebarMenu className="gap-0.5">
                {items.map((item) => {
                  const key = `${item.title}-${item.url}`;

                  if (!item.items)
                    return <SidebarMenuLink key={key} item={item} href={href} />;

                  if (state === "collapsed" && !isMobile)
                    return (
                      <SidebarMenuCollapsedDropdown
                        key={key}
                        item={item}
                        href={href}
                      />
                    );

                  return (
                    <SidebarMenuCollapsible key={key} item={item} href={href} />
                  );
                })}
              </SidebarMenu>
            </CollapsibleContent>
          </Collapsible>
        ) : (
          <SidebarMenu className="gap-0.5">
            {items.map((item) => {
              const key = `${item.title}-${item.url}`;

              if (!item.items)
                return <SidebarMenuLink key={key} item={item} href={href} />;

              if (state === "collapsed" && !isMobile)
                return (
                  <SidebarMenuCollapsedDropdown
                    key={key}
                    item={item}
                    href={href}
                  />
                );

              return (
                <SidebarMenuCollapsible key={key} item={item} href={href} />
              );
            })}
          </SidebarMenu>
        )}
      </SidebarGroup>

      {dividerBelow && <div className="my-2 border-t border-[#E8E8E4] mx-2" />}
    </>
  );
}

function NavBadge({
  children,
  isActive,
}: {
  children: ReactNode;
  isActive?: boolean;
}) {
  return (
    <span
      className={cn(
        "ms-auto flex h-5 min-w-5 items-center justify-center rounded-full px-2 text-[11px] tabular-nums transition-colors shrink-0",
        isActive
          ? "bg-[#1668D6] text-white font-semibold"
          : "bg-[#F2F2F0] text-[#6B6D75] font-medium"
      )}
    >
      {children}
    </span>
  );
}

function SidebarMenuLink({ item, href }: { item: NavLink; href: string }) {
  const { setOpenMobile } = useSidebar();
  const isActive = checkIsActive(href, item);

  return (
    <SidebarMenuItem>
      <SidebarMenuButton
        asChild
        isActive={isActive}
        tooltip={item.title}
        className={cn(
          "h-9 px-3 rounded-xl text-[13.5px] transition-colors gap-3 w-full font-normal cursor-pointer",
          isActive
            ? "!bg-[#EEF4FD] !text-[#1668D6] font-medium [&>svg]:!text-[#1668D6]"
            : "!text-[#374151] hover:!bg-[#F6F7F9] hover:!text-[#1A1A1E] [&>svg]:!text-[#6B6D75] hover:[&>svg]:!text-[#1A1A1E]"
        )}
      >
        <Link to={item.url} onClick={() => setOpenMobile(false)}>
          {item.icon && <item.icon className="size-4 shrink-0" />}
          <span className="flex-1 truncate"><Term>{item.title}</Term></span>
          {item.badge && <NavBadge isActive={isActive}>{item.badge}</NavBadge>}
        </Link>
      </SidebarMenuButton>
    </SidebarMenuItem>
  );
}

function SidebarMenuCollapsible({
  item,
  href,
}: {
  item: NavCollapsible;
  href: string;
}) {
  const { setOpenMobile } = useSidebar();
  return (
    <Collapsible
      asChild
      defaultOpen={checkIsActive(href, item, true)}
      className="group/collapsible"
    >
      <SidebarMenuItem>
        <CollapsibleTrigger asChild>
          <SidebarMenuButton tooltip={item.title}>
            {item.icon && <item.icon />}
            <span><Term>{item.title}</Term></span>
            {item.badge && <NavBadge>{item.badge}</NavBadge>}
            <ChevronRight className="ms-auto transition-transform duration-200 group-data-[state=open]/collapsible:rotate-90 rtl:rotate-180" />
          </SidebarMenuButton>
        </CollapsibleTrigger>
        <CollapsibleContent className="CollapsibleContent">
          <SidebarMenuSub>
            {item.items.map((subItem) => (
              <SidebarMenuSubItem key={subItem.title}>
                <SidebarMenuSubButton
                  asChild
                  isActive={checkIsActive(href, subItem)}
                >
                  <Link to={subItem.url} onClick={() => setOpenMobile(false)}>
                    {subItem.icon && <subItem.icon />}
                    <span>{subItem.title}</span>
                    {subItem.badge && <NavBadge>{subItem.badge}</NavBadge>}
                  </Link>
                </SidebarMenuSubButton>
              </SidebarMenuSubItem>
            ))}
          </SidebarMenuSub>
        </CollapsibleContent>
      </SidebarMenuItem>
    </Collapsible>
  );
}

function SidebarMenuCollapsedDropdown({
  item,
  href,
}: {
  item: NavCollapsible;
  href: string;
}) {
  return (
    <SidebarMenuItem>
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <SidebarMenuButton
            tooltip={item.title}
            isActive={checkIsActive(href, item)}
          >
            {item.icon && <item.icon />}
            <span><Term>{item.title}</Term></span>
            {item.badge && <NavBadge>{item.badge}</NavBadge>}
            <ChevronRight className="ms-auto transition-transform duration-200 group-data-[state=open]/collapsible:rotate-90" />
          </SidebarMenuButton>
        </DropdownMenuTrigger>
        <DropdownMenuContent side="right" align="start" sideOffset={4}>
          <DropdownMenuLabel>
            {item.title} {item.badge ? `(${item.badge})` : ""}
          </DropdownMenuLabel>
          <DropdownMenuSeparator />
          {item.items.map((sub) => (
            <DropdownMenuItem key={`${sub.title}-${sub.url}`} asChild>
              <Link
                to={sub.url}
                className={`${checkIsActive(href, sub) ? "bg-secondary" : ""}`}
              >
                {sub.icon && <sub.icon />}
                <span className="max-w-52 text-wrap">{sub.title}</span>
                {sub.badge && (
                  <span className="ms-auto text-xs">{sub.badge}</span>
                )}
              </Link>
            </DropdownMenuItem>
          ))}
        </DropdownMenuContent>
      </DropdownMenu>
    </SidebarMenuItem>
  );
}

function checkIsActive(href: string, item: NavItem, mainNav = false) {
  if (!item.url) return false;
  const path = typeof item.url === "string" ? item.url : "";
  const targetUrl = path.startsWith("/") ? path : `/admin/${path}`;
  const currentPath = href.split("?")[0];

  if (currentPath === targetUrl) return true;
  if (
    targetUrl !== "/admin" &&
    targetUrl !== "/admin/overview" &&
    currentPath.startsWith(`${targetUrl}/`)
  ) {
    return true;
  }
  if (
    mainNav &&
    currentPath.split("/")[1] !== "" &&
    currentPath.split("/")[1] === targetUrl.split("/")[1]
  ) {
    return true;
  }
  return false;
}

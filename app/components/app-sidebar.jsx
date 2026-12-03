"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { CalendarDays, ClipboardList, LayoutDashboard, Users } from "lucide-react";
import {
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarGroupContent,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
} from "@/components/ui/sidebar";

export default function AppSidebar() {
  const pathname = usePathname();
  

  return (
    <Sidebar collapsible="none" className="sticky top-0 h-svh shrink-0">
      <SidebarHeader className="p-4">
        <span className="text-lg font-semibold">App Title</span>
      </SidebarHeader>
      <SidebarContent>
        <SidebarGroup>
          <SidebarGroupContent>
            <nav aria-label="Navigazione principale">
              <SidebarMenu>
                <SidebarMenuItem>
                  <SidebarMenuButton
                    render={<Link href="/" />}
                    isActive={pathname === "/"}
                    aria-current={pathname === "/" ? "page" : undefined}
                  >
                    <LayoutDashboard aria-hidden="true" />
                    <span>Dashboard</span>
                  </SidebarMenuButton>
                </SidebarMenuItem>
                <SidebarMenuItem>
                  <SidebarMenuButton
                    render={<Link href="/students" />}
                    isActive={pathname === "/students" || pathname.startsWith("/students/")}
                    aria-current={pathname === "/students" ? "page" : undefined}
                  >
                    <Users aria-hidden="true" />
                    <span>Ragazzi</span>
                  </SidebarMenuButton>
                </SidebarMenuItem>
                <SidebarMenuItem>
                  <SidebarMenuButton
                    render={<Link href="/appointment" />}
                    isActive={pathname === "/appointment" || pathname.startsWith("/appointment/")}
                    aria-current={pathname === "/appointment" ? "page" : undefined}
                  >
                    <CalendarDays aria-hidden="true" />
                    <span>Appuntamenti</span>
                  </SidebarMenuButton>
                </SidebarMenuItem>
                <SidebarMenuItem>
                  <SidebarMenuButton
                    render={<Link href="/activity" />}
                    isActive={pathname === "/activity" || pathname.startsWith("/activity/")}
                    aria-current={pathname === "/activity" ? "page" : undefined}
                  >
                    <ClipboardList aria-hidden="true" />
                    <span>Attività</span>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              </SidebarMenu>
            </nav>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>
    </Sidebar>
  );
}

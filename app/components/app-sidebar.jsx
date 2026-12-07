"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { BookOpen, CalendarDays, ClipboardList, DoorOpen, LayoutDashboard, Tags, Users } from "lucide-react";
import { api } from "@/app/lib/api";
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
} from "@/components/ui/sidebar";

export default function AppSidebar() {
  const pathname = usePathname();
  const router = useRouter();
  const [loggingOut, setLoggingOut] = useState(false);
  const [logoutMessage, setLogoutMessage] = useState("");

  function handleLogout() {
    if (loggingOut) return;

    const token = sessionStorage.getItem("access_token");

    function exitSession() {
      sessionStorage.removeItem("access_token");
      router.replace("/login");
    }

    if (!token) {
      exitSession();
      return;
    }

    setLoggingOut(true);
    setLogoutMessage("");

    api.post("/auth/logout", null, {
      headers: { Authorization: `Bearer ${token}` },
      timeout: 15000,
    })
      .then(() => exitSession())
      .catch((error) => {
        if (error.response?.status === 401) {
          exitSession();
        } else {
          setLogoutMessage("Impossibile uscire. Riprova.");
        }
      })
      .finally(() => setLoggingOut(false));
  }

  return (
    <Sidebar collapsible="none" className="sticky top-0 h-svh shrink-0">
      <SidebarHeader className="p-4">
        <span className="text-lg font-semibold">Filo - Demo</span>
      </SidebarHeader>
      <SidebarContent>
        <SidebarGroup>
          <SidebarGroupContent>
            <nav aria-label="Navigazione principale">
              <SidebarMenu className="gap-2">
                <SidebarMenuItem>
                  <SidebarMenuButton
                    render={<Link href="/" />}
                    size="lg"
                    className="gap-3 px-3 text-base [&_svg]:size-5"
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
                    size="lg"
                    className="gap-3 px-3 text-base [&_svg]:size-5"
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
                    size="lg"
                    className="gap-3 px-3 text-base [&_svg]:size-5"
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
                    size="lg"
                    className="gap-3 px-3 text-base [&_svg]:size-5"
                    isActive={pathname === "/activity" || pathname.startsWith("/activity/")}
                    aria-current={pathname === "/activity" ? "page" : undefined}
                  >
                    <ClipboardList aria-hidden="true" />
                    <span>Attività</span>
                  </SidebarMenuButton>
                </SidebarMenuItem>
                <SidebarMenuItem>
                  <SidebarMenuButton
                    render={<Link href="/subjects" />}
                    size="lg"
                    className="gap-3 px-3 text-base [&_svg]:size-5"
                    isActive={pathname === "/subjects" || pathname.startsWith("/subjects/")}
                    aria-current={pathname === "/subjects" ? "page" : undefined}
                  >
                    <BookOpen aria-hidden="true" />
                    <span>Materie</span>
                  </SidebarMenuButton>
                </SidebarMenuItem>
                <SidebarMenuItem>
                  <SidebarMenuButton
                    render={<Link href="/activity-types" />}
                    size="lg"
                    className="gap-3 px-3 text-base [&_svg]:size-5"
                    isActive={pathname === "/activity-types" || pathname.startsWith("/activity-types/")}
                    aria-current={pathname === "/activity-types" ? "page" : undefined}
                  >
                    <Tags aria-hidden="true" />
                    <span>Tipologie</span>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              </SidebarMenu>
            </nav>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>
      <SidebarFooter className="mt-auto border-t border-white/10 p-3">
        {logoutMessage && (
          <p role="alert" className="px-2 pb-2 text-sm">
            {logoutMessage}
          </p>
        )}
        <SidebarMenu>
          <SidebarMenuItem>
            <SidebarMenuButton
              type="button"
              onClick={handleLogout}
              disabled={loggingOut}
              className="h-10 gap-3"
            >
              <DoorOpen aria-hidden="true" />
              <span>{loggingOut ? "Uscita…" : "Esci"}</span>
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarFooter>
    </Sidebar>
  );
}

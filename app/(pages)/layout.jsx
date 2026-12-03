import AppSidebar from "@/app/components/app-sidebar";
import { SidebarProvider } from "@/components/ui/sidebar";

export default function PagesLayout({ children }) {
  return (
    <SidebarProvider>
      <AppSidebar />
      <main className="min-w-0 flex-1 p-8">{children}</main>
    </SidebarProvider>
  );
}

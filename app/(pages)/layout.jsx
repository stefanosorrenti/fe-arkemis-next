"use client";

import AppLoading from "@/app/components/app-loading";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { api } from "@/app/lib/api";
import AppSidebar from "@/app/components/app-sidebar";
import { SidebarProvider } from "@/components/ui/sidebar";

export default function PagesLayout({ children }) {
  const router = useRouter();
  const [checkingSession, setCheckingSession] = useState(true);
  const [message, setMessage] = useState("");

  useEffect(() => {
    const token = sessionStorage.getItem("access_token");

    if (!token) {
      router.replace("/login");
      return;
    }

    api.get("/auth/me", {
      headers: { Authorization: `Bearer ${token}` },
      timeout: 15000,
    })
      .then(() => setCheckingSession(false))
      .catch((error) => {
        if (error.response?.status === 401) {
          sessionStorage.removeItem("access_token");
          router.replace("/login");
        } else {
          setMessage("Impossibile verificare la sessione. Riprova tra poco.");
        }
      });
  }, [router]);

  if (message) {
    return <main className="p-8" role="alert">{message}</main>;
  }

  if (checkingSession) {
    return <main><AppLoading label="Verifica della sessione…" className="min-h-svh" /></main>;
  }

  return (
    <SidebarProvider>
      <AppSidebar />
      <main className="min-w-0 flex-1 p-8">{children}</main>
    </SidebarProvider>
  );
}

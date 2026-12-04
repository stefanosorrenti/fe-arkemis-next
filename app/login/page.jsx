"use client";

import AppLoading from "@/app/components/app-loading";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { api } from "@/app/lib/api";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

export default function LoginPage() {
  const router = useRouter();
  const [checkingSession, setCheckingSession] = useState(true);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");

  useEffect(() => {
    const token = sessionStorage.getItem("access_token");

    if (!token) {
      setCheckingSession(false);
      return;
    }

    api.get("/auth/me", {
      headers: { Authorization: `Bearer ${token}` },
      timeout: 15000,
    })
      .then(() => router.replace("/"))
      .catch((error) => {
        if (error.response?.status === 401) {
          sessionStorage.removeItem("access_token");
        } else {
          setMessage("Impossibile verificare la sessione. Riprova tra poco.");
        }
        setCheckingSession(false);
      });
  }, [router]);

  function handleSubmit(event) {
    event.preventDefault();
    if (loading) return;

    const formData = new FormData(event.currentTarget);
    setLoading(true);
    setMessage("");

    api.post("/auth/login", {
      email: formData.get("email").trim(),
      password: formData.get("password"),
    })
      .then((response) => {
        sessionStorage.setItem("access_token", response.data.access_token);
        router.replace("/");
      })
      .catch((error) => {
        const detail = error.response?.data?.detail;
        setMessage(
          typeof detail === "string"
            ? detail
            : "Impossibile completare l'accesso. Riprova."
        );
      })
      .finally(() => setLoading(false));
  }

  if (checkingSession) {
    return <main><AppLoading label="Verifica della sessione…" className="min-h-svh" /></main>;
  }

  return (
    <main className="flex min-h-svh items-center justify-center p-8">
      <section className="w-full max-w-sm space-y-6" aria-labelledby="login-title">
        <div className="space-y-2">
          <p className="text-sm text-muted-foreground">App Title</p>
          <h1 id="login-title" className="text-2xl font-semibold">Accedi</h1>
        </div>
        <form method="post" className="space-y-4" onSubmit={handleSubmit} aria-busy={loading}>
          <div className="space-y-2">
            <label htmlFor="email" className="text-sm font-medium">Email</label>
            <Input
              id="email"
              name="email"
              type="email"
              autoComplete="username"
              required
            />
          </div>
          <div className="space-y-2">
            <label htmlFor="password" className="text-sm font-medium">Password</label>
            <Input
              id="password"
              name="password"
              type="password"
              autoComplete="current-password"
              minLength={12}
              maxLength={128}
              required
            />
          </div>
          {message && <p role="status" className="text-sm">{message}</p>}
          <Button type="submit" className="w-full" disabled={loading}>
            {loading ? <AppLoading label="Accesso in corso…" className="min-h-0 text-current [&_svg]:size-4" /> : "Accedi"}
          </Button>
        </form>
      </section>
    </main>
  );
}

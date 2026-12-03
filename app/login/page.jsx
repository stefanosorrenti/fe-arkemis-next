"use client";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

export default function LoginPage() {
  return (
    <main className="flex min-h-svh items-center justify-center p-8">
      <section className="w-full max-w-sm space-y-6" aria-labelledby="login-title">
        <div className="space-y-2">
          <p className="text-sm text-muted-foreground">App Title</p>
          <h1 id="login-title" className="text-2xl font-semibold">Accedi</h1>
        </div>
        <form method="post" className="space-y-4" onSubmit={(event) => event.preventDefault()}>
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
          {/* Da abilitare quando viene collegata l'autenticazione. */}
          <Button type="submit" className="w-full" disabled>Accedi</Button>
        </form>
      </section>
    </main>
  );
}

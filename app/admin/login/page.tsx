import { redirect } from "next/navigation";
import { Suspense } from "react";
import { getAdmin } from "@/lib/admin-auth";
import { LoginForm } from "./LoginForm";

export default function AdminLoginPage() {
  return (
    <main className="flex min-h-svh items-center justify-center px-5 py-12">
      <div className="glass w-full max-w-sm rounded-[22px] p-7 sm:p-8">
        <p className="text-center font-script text-4xl text-[var(--heading-gold)]">Invitea</p>
        <h1 className="mt-1 text-center font-display text-lg text-[var(--text)]">RSVP dashboard</h1>
        <p className="mb-6 mt-1 text-center text-sm text-[var(--text-muted)]">Sign in to see your guests’ replies.</p>
        {/* Reads the session cookie, so it sits behind a Suspense boundary */}
        <Suspense fallback={<div className="h-56" />}>
          <RedirectIfSignedIn>
            <LoginForm />
          </RedirectIfSignedIn>
        </Suspense>
      </div>
    </main>
  );
}

async function RedirectIfSignedIn({ children }: { children: React.ReactNode }) {
  if (await getAdmin()) redirect("/admin");
  return children;
}

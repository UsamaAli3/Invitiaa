import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Invitea — RSVP dashboard",
  robots: { index: false, follow: false },
};

export default function AdminLayout({ children }: LayoutProps<"/admin">) {
  return <div className="min-h-svh bg-[var(--page-bg)] text-[var(--text)]">{children}</div>;
}

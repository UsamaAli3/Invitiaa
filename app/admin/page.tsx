import Link from "next/link";
import { namesInOrder } from "@/lib/couple";
import { Suspense } from "react";
import { requireAdmin } from "@/lib/admin-auth";
import { getInvitation, listInvitationSlugs } from "@/lib/invitations";
import { listRsvps, type StoredRsvp } from "@/lib/rsvp-store";
import type { InvitationData } from "@/lib/types";
import { logout } from "./actions";
import { DeleteRsvpForm } from "./DeleteRsvpForm";

type Status = "all" | "yes" | "no";

export default function AdminPage({ searchParams }: PageProps<"/admin">) {
  return (
    <Suspense fallback={<p className="p-10 text-center text-[var(--text-muted)]">Loading replies…</p>}>
      <Dashboard searchParams={searchParams} />
    </Suspense>
  );
}

const dateFmt = new Intl.DateTimeFormat("en-GB", {
  timeZone: "Asia/Dubai",
  day: "numeric",
  month: "short",
  year: "numeric",
  hour: "2-digit",
  minute: "2-digit",
});

async function Dashboard({ searchParams }: { searchParams: PageProps<"/admin">["searchParams"] }) {
  const admin = await requireAdmin();
  const sp = await searchParams;
  const status: Status = sp.status === "yes" || sp.status === "no" ? sp.status : "all";

  const invitations = (await Promise.all((await listInvitationSlugs()).map((s) => getInvitation(s)))).filter(
    (i): i is InvitationData => i !== null,
  );
  const slugParam = typeof sp.slug === "string" ? sp.slug : undefined;
  const current = invitations.find((i) => i.slug === slugParam) ?? invitations[0];
  if (!current) return <p className="p-10 text-center">No invitations yet.</p>;

  const all = await listRsvps(current.slug);
  const accepted = all.filter((r) => r.attending);
  const declined = all.filter((r) => !r.attending);
  const shown = status === "yes" ? accepted : status === "no" ? declined : all;
  const eventName = (id: string) => current.events.find((e) => e.id === id)?.name.en ?? id;
  const href = (s: Status) => `/admin?slug=${encodeURIComponent(current.slug)}&status=${s}`;

  return (
    <main className="mx-auto max-w-6xl px-4 py-8 sm:px-6">
      {/* header */}
      <header className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="font-script text-3xl leading-none text-[var(--heading-gold)]">Invitea</p>
          <h1 className="mt-1 font-display text-2xl">RSVP dashboard</h1>
          <p className="text-sm text-[var(--text-muted)]">Signed in as {admin.email}</p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <a
            href={`/admin/rsvps.csv?slug=${encodeURIComponent(current.slug)}`}
            className="btn-outline inline-flex min-h-10 items-center rounded-full px-4 text-sm hover:bg-gold-light/25"
          >
            Download CSV
          </a>
          <form action={logout}>
            <button type="submit" className="btn-gold inline-flex min-h-10 items-center rounded-full px-4 text-sm">
              Log out
            </button>
          </form>
        </div>
      </header>

      {/* invitation picker (only when there is more than one) */}
      {invitations.length > 1 && (
        <nav className="mt-6 flex flex-wrap gap-2" aria-label="Invitations">
          {invitations.map((inv) => (
            <Link
              key={inv.slug}
              href={`/admin?slug=${encodeURIComponent(inv.slug)}`}
              aria-current={inv.slug === current.slug ? "page" : undefined}
              className={`rounded-full border px-4 py-2 text-sm ${inv.slug === current.slug ? "border-gold bg-gold-light/30" : "border-[var(--glass-border)]"}`}
            >
              {namesInOrder(inv)[0].en} & {namesInOrder(inv)[1].en}
              {inv.adminLabel && <span className="text-[var(--text-muted)]"> · {inv.adminLabel}</span>}
            </Link>
          ))}
        </nav>
      )}

      <section className="mt-6">
        <h2 className="font-display text-lg">
          {namesInOrder(current)[0].en} & {namesInOrder(current)[1].en}
          {current.adminLabel && <span className="text-[var(--text-muted)]"> · {current.adminLabel}</span>}{" "}
          <Link href={`/invite/${current.slug}`} className="text-sm text-[var(--heading-gold)] underline-offset-4 hover:underline">
            (view invitation)
          </Link>
        </h2>

        {/* summary */}
        <div className="mt-4 grid grid-cols-3 gap-3">
          <Stat label="Replies" value={all.length} />
          <Stat label="Accepted" value={accepted.length} tone="yes" />
          <Stat label="Declined" value={declined.length} tone="no" />
        </div>
        <div className="mt-3 flex flex-wrap gap-2 text-sm">
          {current.events.map((ev) => {
            const coming = accepted.filter((r) => r.events.includes(ev.id)).length;
            return (
              <span key={ev.id} className="glass rounded-full px-3 py-1.5">
                {ev.name.en}: <strong className="font-semibold">{coming}</strong> coming
              </span>
            );
          })}
        </div>
      </section>

      {/* filters */}
      <nav className="mt-8 flex gap-2" aria-label="Filter replies">
        {(
          [
            ["all", `All (${all.length})`],
            ["yes", `Accepted (${accepted.length})`],
            ["no", `Declined (${declined.length})`],
          ] as const
        ).map(([s, label]) => (
          <Link
            key={s}
            href={href(s)}
            aria-current={status === s ? "page" : undefined}
            className={`rounded-full px-4 py-2 text-sm transition-colors ${status === s ? "btn-gold" : "border border-[var(--glass-border)] hover:bg-gold-light/20"}`}
          >
            {label}
          </Link>
        ))}
      </nav>

      {shown.length === 0 ? (
        <p className="glass mt-4 rounded-2xl p-8 text-center text-[var(--text-muted)]">No replies here yet.</p>
      ) : (
        <>
          {/* table on wide screens */}
          <div className="glass mt-4 hidden overflow-x-auto rounded-2xl md:block">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-[var(--rule)] text-xs uppercase tracking-wider text-[var(--text-muted)]">
                <tr>
                  <th className="px-4 py-3 font-medium">Guest</th>
                  <th className="px-4 py-3 font-medium">Reply</th>
                  <th className="px-4 py-3 font-medium">Events</th>
                  <th className="px-4 py-3 font-medium">Message</th>
                  <th className="px-4 py-3 font-medium">Replied (Dubai time)</th>
                  <th className="px-4 py-3 font-medium">Actions</th>
                </tr>
              </thead>
              <tbody>
                {shown.map((r) => (
                  <tr key={r.id} className="border-b border-[var(--rule)] align-top last:border-0">
                    <td className="px-4 py-3">
                      <div className="font-medium">{r.name}</div>
                      <Phone phone={r.phone} />
                    </td>
                    <td className="px-4 py-3">
                      <Badge yes={r.attending} />
                    </td>
                    <td className="px-4 py-3">{r.attending ? r.events.map(eventName).join(", ") : "—"}</td>
                    <td className="max-w-xs px-4 py-3 whitespace-pre-wrap break-words text-[var(--text-muted)]">{r.message || "—"}</td>
                    <td className="px-4 py-3 whitespace-nowrap text-[var(--text-muted)]">
                      {dateFmt.format(new Date(r.updatedAt))}
                      {r.updatedAt !== r.createdAt && <div className="text-xs">(changed reply)</div>}
                    </td>
                    <td className="px-4 py-3">
                      <DeleteRsvpForm guestName={r.name} rsvpId={r.id} slug={current.slug} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* cards on phones */}
          <ul className="mt-4 space-y-3 md:hidden">
            {shown.map((r) => (
              <ReplyCard key={r.id} r={r} eventName={eventName} slug={current.slug} />
            ))}
          </ul>
        </>
      )}
    </main>
  );
}

function Stat({ label, value, tone }: { label: string; value: number; tone?: "yes" | "no" }) {
  const color = tone === "yes" ? "text-[#4f7a4a] dark:text-[#9fd09a]" : tone === "no" ? "text-[#a14a33] dark:text-[#f0a48c]" : "text-[var(--heading-gold)]";
  return (
    <div className="glass rounded-2xl p-4">
      <div className={`font-display text-3xl ${color}`}>{value}</div>
      <div className="text-xs uppercase tracking-wider text-[var(--text-muted)]">{label}</div>
    </div>
  );
}

function Badge({ yes }: { yes: boolean }) {
  return yes ? (
    <span className="inline-block rounded-full bg-[#4f7a4a]/15 px-2.5 py-1 text-xs font-medium text-[#3f6a3a] dark:text-[#9fd09a]">Accepted</span>
  ) : (
    <span className="inline-block rounded-full bg-[#a14a33]/12 px-2.5 py-1 text-xs font-medium text-[#a14a33] dark:text-[#f0a48c]">Declined</span>
  );
}

function Phone({ phone }: { phone: string }) {
  if (!phone) return <div className="text-xs text-[var(--text-muted)]">No number</div>;
  return (
    <a
      href={`https://wa.me/${phone.replace(/\D/g, "")}`}
      target="_blank"
      rel="noopener noreferrer"
      dir="ltr"
      className="text-xs text-[var(--heading-gold)] underline-offset-4 hover:underline"
    >
      {phone}
    </a>
  );
}

function ReplyCard({
  r,
  eventName,
  slug,
}: {
  r: StoredRsvp;
  eventName: (id: string) => string;
  slug: string;
}) {
  return (
    <li className="glass rounded-2xl p-4">
      <div className="flex items-start justify-between gap-3">
        <div>
          <div className="font-medium">{r.name}</div>
          <Phone phone={r.phone} />
        </div>
        <Badge yes={r.attending} />
      </div>
      {r.attending && (
        <p className="mt-2 text-sm">{r.events.map(eventName).join(", ")}</p>
      )}
      {r.message && <p className="mt-2 whitespace-pre-wrap break-words text-sm text-[var(--text-muted)]">“{r.message}”</p>}
      <p className="mt-2 text-xs text-[var(--text-muted)]">
        {dateFmt.format(new Date(r.updatedAt))} (Dubai){r.updatedAt !== r.createdAt ? " · changed reply" : ""}
      </p>
      <div className="mt-3">
        <DeleteRsvpForm guestName={r.name} rsvpId={r.id} slug={slug} />
      </div>
    </li>
  );
}

import { getAdmin } from "@/lib/admin-auth";
import { getInvitation } from "@/lib/invitations";
import { listRsvps } from "@/lib/rsvp-store";

/** CSV export of one invitation's replies (admin only). Opens in Excel / Google Sheets. */
export async function GET(request: Request) {
  if (!(await getAdmin())) return new Response("Unauthorized", { status: 401 });

  const slug = new URL(request.url).searchParams.get("slug") ?? "";
  const invitation = await getInvitation(slug);
  if (!invitation) return new Response("Unknown invitation", { status: 404 });

  const rows = await listRsvps(slug);
  const eventName = (id: string) => invitation.events.find((e) => e.id === id)?.name.en ?? id;
  // Quote every cell; neutralise spreadsheet formulas (=, +, -, @) typed by guests.
  const cell = (v: string | number) => {
    let s = String(v);
    if (/^[=+\-@\t\r]/.test(s)) s = `'${s}`;
    return `"${s.replace(/"/g, '""')}"`;
  };
  const header = ["Name", "WhatsApp", "Reply", "Events", "Message", "Language", "Replied at (UTC)"];
  const lines = rows.map((r) =>
    [
      r.name,
      r.phone,
      r.attending ? "Accepted" : "Declined",
      r.attending ? r.events.map(eventName).join("; ") : "",
      r.message,
      r.lang,
      r.updatedAt,
    ]
      .map(cell)
      .join(","),
  );
  // BOM so Excel reads Urdu text as UTF-8
  const csv = "﻿" + [header.map(cell).join(","), ...lines].join("\r\n");

  return new Response(csv, {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="rsvps-${slug}.csv"`,
      "Cache-Control": "no-store",
    },
  });
}

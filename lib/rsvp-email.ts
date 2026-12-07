import "server-only";
import { namesInOrder } from "./couple";
import nodemailer, { type Transporter } from "nodemailer";
import type { StoredRsvp } from "./rsvp-store";
import type { InvitationData } from "./types";

/*
 * Emails each RSVP to the host through Gmail SMTP.
 * Set in .env.local (development) or the host's environment settings (production):
 *   GMAIL_USER          the Gmail address that sends the email
 *   GMAIL_APP_PASSWORD  a 16-character Google App Password (not the normal Gmail password)
 *   RSVP_NOTIFY_TO      who receives it (comma-separated; defaults to GMAIL_USER)
 * If GMAIL_USER / GMAIL_APP_PASSWORD are missing, emails are skipped and RSVPs still save.
 */

function getMailConfig() {
  const user = process.env.GMAIL_USER?.trim();
  const pass = process.env.GMAIL_APP_PASSWORD?.replace(/\s+/g, ""); // Google shows it in groups of 4
  if (!user || !pass) return null;
  const to = process.env.RSVP_NOTIFY_TO?.trim() || user;
  return { user, pass, to };
}

let transporter: Transporter | null = null;
function getTransporter(user: string, pass: string) {
  transporter ??= nodemailer.createTransport({ service: "gmail", auth: { user, pass } });
  return transporter;
}

const esc = (s: string) =>
  s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);

export async function sendRsvpEmail(rsvp: StoredRsvp, invitation: InvitationData, isUpdate: boolean) {
  const cfg = getMailConfig();
  if (!cfg) {
    console.warn("RSVP email skipped: set GMAIL_USER and GMAIL_APP_PASSWORD in .env.local");
    return;
  }

  const couple = `${namesInOrder(invitation)[0].en} & ${namesInOrder(invitation)[1].en}`;
  const status = rsvp.attending ? "Accepted" : "Declined";
  const heading = isUpdate ? "RSVP updated" : "New RSVP";
  const events = rsvp.attending
    ? rsvp.events.map((id) => invitation.events.find((e) => e.id === id)?.name.en ?? id).join(", ")
    : "—";
  const when = new Intl.DateTimeFormat("en-GB", {
    dateStyle: "medium",
    timeStyle: "short",
    timeZone: "Asia/Dubai",
  }).format(new Date(rsvp.updatedAt));
  const phoneDigits = rsvp.phone.replace(/\D/g, "");
  const site = process.env.NEXT_PUBLIC_SITE_URL?.replace(/\/$/, "");

  const rows: [string, string][] = [
    ["Reply", `${rsvp.attending ? "✅" : "❌"} ${status}${isUpdate ? " (changed reply)" : ""}`],
    ["Name", rsvp.name],
    ["WhatsApp", rsvp.phone || "—"],
    ["Events", events],
    ["Message", rsvp.message || "—"],
    ["Language", rsvp.lang === "ur" ? "Urdu" : "English"],
    ["Replied at", `${when} (Dubai time)`],
  ];

  const text = [
    `${heading} for ${couple}`,
    "",
    ...rows.map(([k, v]) => `${k}: ${v}`),
    ...(site ? ["", `All replies: ${site}/admin`] : []),
  ].join("\n");

  const html = `<div style="font-family:Georgia,serif;max-width:520px;margin:auto;color:#3b2f1e">
  <h2 style="color:#a67c2e;font-weight:normal;margin:0 0 4px">${esc(heading)}: ${esc(couple)}</h2>
  <p style="margin:0 0 16px;color:#7a6a55">${esc(invitation.slug)}</p>
  <table style="border-collapse:collapse;width:100%;font-family:Arial,sans-serif;font-size:14px">
    ${rows
      .map(
        ([k, v]) =>
          `<tr><td style="padding:8px 10px;border-bottom:1px solid #eee2c8;color:#7a6a55;width:110px;vertical-align:top">${esc(k)}</td><td style="padding:8px 10px;border-bottom:1px solid #eee2c8" dir="auto">${esc(v)}</td></tr>`,
      )
      .join("")}
  </table>
  ${phoneDigits ? `<p style="margin-top:18px"><a href="https://wa.me/${phoneDigits}" style="color:#1f8a4c">Message ${esc(rsvp.name)} on WhatsApp</a></p>` : ""}
  ${site ? `<p><a href="${esc(site)}/admin" style="color:#a67c2e">Open the RSVP dashboard</a></p>` : ""}
</div>`;

  await getTransporter(cfg.user, cfg.pass).sendMail({
    from: { name: "Invitea RSVP", address: cfg.user },
    to: cfg.to,
    subject: `${rsvp.attending ? "✅" : "❌"} ${isUpdate ? heading : status}: ${rsvp.name} — ${couple}`,
    text,
    html,
  });
}

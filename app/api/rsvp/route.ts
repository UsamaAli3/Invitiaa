import { after, NextResponse, type NextRequest } from "next/server";
import { randomUUID } from "node:crypto";
import { MongoServerError } from "mongodb";
import { rsvpSchema } from "@/lib/rsvp-schema";
import { getInvitation } from "@/lib/invitations";
import { saveRsvp } from "@/lib/rsvp-store";
import { sendRsvpEmail } from "@/lib/rsvp-email";

const DEVICE_COOKIE = "invitea-rsvp-device";

export async function POST(request: NextRequest) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ ok: false, error: "Invalid JSON" }, { status: 400 });
  }

  const parsed = rsvpSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { ok: false, error: "Validation failed", issues: parsed.error.issues },
      { status: 400 },
    );
  }

  const invitation = await getInvitation(parsed.data.slug);
  if (!invitation) {
    return NextResponse.json({ ok: false, error: "Unknown invitation" }, { status: 404 });
  }

  const validIds = new Set(invitation.events.map((e) => e.id));
  const data = {
    ...parsed.data,
    events: parsed.data.attending ? parsed.data.events.filter((id) => validIds.has(id)) : [],
  };
  if (data.attending && data.events.length === 0) {
    return NextResponse.json({ ok: false, error: "Unknown events" }, { status: 400 });
  }

  const existingDeviceId = request.cookies.get(DEVICE_COOKIE)?.value;
  const deviceId = existingDeviceId || randomUUID();

  try {
    const saved = await saveRsvp(data, deviceId);
    // Email the host after the response is sent, so the guest never waits on Gmail.
    after(() =>
      sendRsvpEmail(saved, invitation, saved.createdAt !== saved.updatedAt).catch((err) =>
        console.error("RSVP email failed", err),
      ),
    );
    const response = NextResponse.json({ ok: true, id: saved.id }, { status: 200 });
    if (!existingDeviceId) {
      response.cookies.set(DEVICE_COOKIE, deviceId, {
        httpOnly: true,
        secure: process.env.NODE_ENV === "production",
        sameSite: "lax",
        path: "/",
        maxAge: 60 * 60 * 24 * 365,
      });
    }
    return response;
  } catch (err) {
    if (err instanceof MongoServerError && err.code === 11000) {
      return NextResponse.json(
        { ok: false, error: "This device has already submitted an RSVP for this invitation" },
        { status: 409 },
      );
    }
    console.error("RSVP save failed", err);
    return NextResponse.json({ ok: false, error: "Could not save" }, { status: 500 });
  }
}

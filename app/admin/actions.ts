"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import {
  checkCredentials,
  clearFailures,
  clientIp,
  endSession,
  getAdmin,
  getAdminConfig,
  isRateLimited,
  recordFailure,
  startSession,
} from "@/lib/admin-auth";
import { getInvitation } from "@/lib/invitations";
import { deleteRsvp as deleteStoredRsvp } from "@/lib/rsvp-store";

export interface LoginState {
  error?: string;
  email?: string;
}

export interface DeleteRsvpState {
  error?: string;
}

const rsvpIdSchema = z.string().uuid();

export async function login(_prev: LoginState, formData: FormData): Promise<LoginState> {
  const email = String(formData.get("email") ?? "").slice(0, 200);
  const password = String(formData.get("password") ?? "").slice(0, 200);

  if (!getAdminConfig()) {
    return { email, error: "Admin login is not set up yet. Add ADMIN_EMAIL, ADMIN_PASSWORD and ADMIN_SESSION_SECRET to the server environment." };
  }
  const ip = await clientIp();
  if (isRateLimited(ip)) {
    return { email, error: "Too many failed attempts. Please wait 15 minutes and try again." };
  }
  if (!email || !password || !checkCredentials(email, password)) {
    recordFailure(ip);
    return { email, error: "Incorrect email or password." };
  }

  clearFailures(ip);
  await startSession(email);
  redirect("/admin");
}

export async function deleteRsvpAction(
  _prev: DeleteRsvpState,
  formData: FormData,
): Promise<DeleteRsvpState> {
  const admin = await getAdmin();
  if (!admin) redirect("/admin/login");

  const slug = formData.get("slug");
  const id = formData.get("id");
  const password = formData.get("password");
  if (typeof slug !== "string" || !slug || typeof id !== "string" || !rsvpIdSchema.safeParse(id).success) {
    return { error: "Invalid RSVP selection. Refresh the dashboard and try again." };
  }

  const ip = await clientIp();
  if (isRateLimited(ip)) {
    return { error: "Too many failed attempts. Please wait 15 minutes and try again." };
  }
  if (typeof password !== "string" || !checkCredentials(admin.email, password)) {
    recordFailure(ip);
    return { error: "Incorrect admin password." };
  }
  clearFailures(ip);

  if (!(await getInvitation(slug))) {
    return { error: "Invitation not found. Refresh the dashboard and try again." };
  }

  const deleted = await deleteStoredRsvp(slug, id);
  if (!deleted) {
    return { error: "This RSVP no longer exists. Refresh the dashboard and try again." };
  }

  revalidatePath("/admin");
  return {};
}

export async function logout() {
  await endSession();
  redirect("/admin/login");
}

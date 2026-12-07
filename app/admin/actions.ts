"use server";

import { redirect } from "next/navigation";
import {
  checkCredentials,
  clearFailures,
  clientIp,
  endSession,
  getAdminConfig,
  isRateLimited,
  recordFailure,
  startSession,
} from "@/lib/admin-auth";

export interface LoginState {
  error?: string;
  email?: string;
}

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

export async function logout() {
  await endSession();
  redirect("/admin/login");
}

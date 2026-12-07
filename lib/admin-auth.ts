import "server-only";
import { createHash, createHmac, timingSafeEqual } from "node:crypto";
import { cookies, headers } from "next/headers";
import { redirect } from "next/navigation";
import { connection } from "next/server";

/*
 * Single-admin login for the RSVP dashboard.
 * Credentials live in server environment variables (.env.local in development):
 *   ADMIN_EMAIL, ADMIN_PASSWORD, ADMIN_SESSION_SECRET (≥ 32 random characters)
 * The session is a signed (HMAC-SHA256) httpOnly cookie, so nothing secret reaches the browser.
 */

export const SESSION_COOKIE = "invitea_admin";
const SESSION_DAYS = 7;

interface AdminConfig {
  email: string;
  password: string;
  secret: string;
}

export function getAdminConfig(): AdminConfig | null {
  const email = process.env.ADMIN_EMAIL?.trim().toLowerCase();
  const password = process.env.ADMIN_PASSWORD;
  const secret = process.env.ADMIN_SESSION_SECRET;
  if (!email || !password || !secret || secret.length < 32) return null;
  return { email, password, secret };
}

/** Constant-time string comparison (hashing first makes the lengths equal). */
function safeEqual(a: string, b: string) {
  const ha = createHash("sha256").update(a).digest();
  const hb = createHash("sha256").update(b).digest();
  return timingSafeEqual(ha, hb);
}

export function checkCredentials(email: string, password: string): boolean {
  const cfg = getAdminConfig();
  if (!cfg) return false;
  // evaluate both so timing doesn't reveal which one was wrong
  const okEmail = safeEqual(email.trim().toLowerCase(), cfg.email);
  const okPassword = safeEqual(password, cfg.password);
  return okEmail && okPassword;
}

/* ───────── signed session token: base64url(payload).base64url(hmac) ───────── */

interface SessionPayload {
  email: string;
  exp: number; // epoch ms
}

const b64 = (s: string) => Buffer.from(s).toString("base64url");
const sign = (data: string, secret: string) => createHmac("sha256", secret).update(data).digest("base64url");

function createToken(email: string, secret: string): string {
  const payload = b64(JSON.stringify({ email, exp: Date.now() + SESSION_DAYS * 86_400_000 } satisfies SessionPayload));
  return `${payload}.${sign(payload, secret)}`;
}

function readToken(token: string | undefined, cfg: AdminConfig): SessionPayload | null {
  if (!token) return null;
  const [payload, sig] = token.split(".");
  if (!payload || !sig || !safeEqual(sig, sign(payload, cfg.secret))) return null;
  try {
    const data = JSON.parse(Buffer.from(payload, "base64url").toString()) as SessionPayload;
    if (data.exp < Date.now() || data.email !== cfg.email) return null;
    return data;
  } catch {
    return null;
  }
}

export async function startSession(email: string) {
  const cfg = getAdminConfig();
  if (!cfg) throw new Error("Admin login is not configured");
  (await cookies()).set(SESSION_COOKIE, createToken(email.trim().toLowerCase(), cfg.secret), {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "strict",
    path: "/admin",
    maxAge: SESSION_DAYS * 86_400,
  });
}

export async function endSession() {
  (await cookies()).delete({ name: SESSION_COOKIE, path: "/admin" });
}

/** The signed-in admin, or null. Reads the request cookie: call it inside a <Suspense> boundary. */
export async function getAdmin(): Promise<{ email: string } | null> {
  const cfg = getAdminConfig();
  if (!cfg) return null;
  const token = (await cookies()).get(SESSION_COOKIE)?.value;
  // The expiry check reads the current time: mark this as request-time work for Cache Components.
  await connection();
  const session = readToken(token, cfg);
  return session ? { email: session.email } : null;
}

/** Use at the top of every admin-only server component / route. */
export async function requireAdmin() {
  const admin = await getAdmin();
  if (!admin) redirect("/admin/login");
  return admin;
}

/* ───────── brute-force protection: 5 failed attempts per IP per 15 minutes ───────── */

const WINDOW_MS = 15 * 60_000;
const MAX_FAILS = 5;
const fails = new Map<string, { count: number; first: number }>();

export async function clientIp(): Promise<string> {
  const h = await headers();
  return h.get("x-forwarded-for")?.split(",")[0]?.trim() || h.get("x-real-ip") || "local";
}

export function isRateLimited(ip: string): boolean {
  const entry = fails.get(ip);
  if (!entry) return false;
  if (Date.now() - entry.first > WINDOW_MS) {
    fails.delete(ip);
    return false;
  }
  return entry.count >= MAX_FAILS;
}

export function recordFailure(ip: string) {
  const entry = fails.get(ip);
  if (!entry || Date.now() - entry.first > WINDOW_MS) fails.set(ip, { count: 1, first: Date.now() });
  else entry.count++;
}

export function clearFailures(ip: string) {
  fails.delete(ip);
}

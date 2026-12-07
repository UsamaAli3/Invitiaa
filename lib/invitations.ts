import { usamaMuntha, usamaMunthaWalima } from "@/data/usama-muntha";
import type { InvitationData } from "@/lib/types";

/**
 * Registry of invitations. To add one, create a data file in /data and add it here.
 * Later, replace the body of getInvitation() with a database query; callers do not change.
 */
const invitations: Record<string, InvitationData> = {
  [usamaMuntha.slug]: usamaMuntha,
  [usamaMunthaWalima.slug]: usamaMunthaWalima,
};

export async function getInvitation(slug: string): Promise<InvitationData | null> {
  "use cache";
  return invitations[slug] ?? null;
}

/** Slugs prerendered at build time (Cache Components needs at least one). */
export async function listInvitationSlugs(): Promise<string[]> {
  return Object.keys(invitations);
}

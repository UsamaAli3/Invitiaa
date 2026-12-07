import "server-only";
import { mkdir, readFile, rename, writeFile } from "node:fs/promises";
import path from "node:path";
import { randomUUID } from "node:crypto";
import type { Rsvp } from "./rsvp-schema";

/**
 * File-backed RSVP store (.data/rsvps.json). Fine for local development and a
 * single long-running server. On serverless hosts the filesystem is read-only or
 * ephemeral, so swap saveRsvp() for a database insert before going live.
 */
export interface StoredRsvp extends Rsvp {
  id: string;
  createdAt: string;
  updatedAt: string;
}

const DATA_DIR = path.join(process.cwd(), ".data");
const FILE = path.join(DATA_DIR, "rsvps.json");

let queue: Promise<unknown> = Promise.resolve();

async function readAll(): Promise<StoredRsvp[]> {
  try {
    return JSON.parse(await readFile(FILE, "utf8")) as StoredRsvp[];
  } catch (err) {
    if ((err as NodeJS.ErrnoException).code === "ENOENT") return [];
    throw err;
  }
}

/** All replies, newest first; optionally only one invitation's. */
export async function listRsvps(slug?: string): Promise<StoredRsvp[]> {
  const all = await readAll();
  return all
    .filter((r) => !slug || r.slug === slug)
    .sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));
}

const keyOf = (r: Pick<Rsvp, "slug" | "name" | "phone">) =>
  `${r.slug}|${r.phone.replace(/\D/g, "") || r.name.trim().toLowerCase()}`;

/** Inserts or updates (same slug + phone, or same name when no phone) a reply. */
export function saveRsvp(input: Rsvp): Promise<StoredRsvp> {
  const run = async () => {
    await mkdir(DATA_DIR, { recursive: true });
    const all = await readAll();
    const now = new Date().toISOString();
    const idx = all.findIndex((r) => keyOf(r) === keyOf(input));
    const record: StoredRsvp =
      idx >= 0
        ? { ...all[idx], ...input, updatedAt: now }
        : { ...input, id: randomUUID(), createdAt: now, updatedAt: now };
    if (idx >= 0) all[idx] = record;
    else all.push(record);
    const tmp = `${FILE}.${process.pid}.tmp`;
    await writeFile(tmp, JSON.stringify(all, null, 2), "utf8");
    await rename(tmp, FILE);
    return record;
  };
  const next = queue.then(run, run);
  queue = next.catch(() => undefined);
  return next;
}

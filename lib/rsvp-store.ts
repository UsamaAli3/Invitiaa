import "server-only";
import { randomUUID } from "node:crypto";
import type { Collection, Document } from "mongodb";
import { rsvpDatabase } from "./mongodb";
import type { Rsvp } from "./rsvp-schema";

export interface StoredRsvp extends Rsvp {
  id: string;
  createdAt: string;
  updatedAt: string;
}

interface RsvpDocument extends Document, StoredRsvp {
  identity: string;
}

const collectionKey = "inviteaRsvpCollectionPromise";
type MongoGlobals = typeof globalThis & {
  [collectionKey]?: {
    uri: string;
    database: string;
    promise: Promise<Collection<RsvpDocument>>;
  };
};

function getCollection(): Promise<Collection<RsvpDocument>> {
  const uri = process.env.MONGODB_URI;
  if (!uri) throw new Error("MONGODB_URI is not configured");
  const database = process.env.MONGODB_DB || "invitea";
  const globals = globalThis as MongoGlobals;
  const cached = globals[collectionKey];
  if (cached?.uri === uri && cached.database === database) return cached.promise;

  const promise: Promise<Collection<RsvpDocument>> = rsvpDatabase()
    .then(async (db) => {
      const collection = db.collection<RsvpDocument>("rsvps");
      await collection.createIndex({ identity: 1 }, { unique: true });
      return collection;
    })
    .catch((error: unknown) => {
      if (globals[collectionKey]?.promise === promise) {
        globals[collectionKey] = undefined;
      }
      throw error;
    });
  globals[collectionKey] = { uri, database, promise };
  return promise;
}

const identityOf = (slug: string, deviceId: string) => `${slug}:device:${deviceId}`;

function toStoredRsvp(document: RsvpDocument): StoredRsvp {
  return {
    id: document.id,
    slug: document.slug,
    name: document.name,
    phone: document.phone,
    attending: document.attending,
    events: document.events,
    guests: document.guests,
    message: document.message,
    lang: document.lang,
    createdAt: document.createdAt,
    updatedAt: document.updatedAt,
  };
}

/** All replies, newest first; optionally only one invitation's. */
export async function listRsvps(slug?: string): Promise<StoredRsvp[]> {
  const collection = await getCollection();
  const documents = await collection
    .find(slug ? { slug } : {})
    .sort({ updatedAt: -1 })
    .toArray();
  return documents.map(toStoredRsvp);
}

/** Allows one reply per device for each invitation. */
export async function saveRsvp(input: Rsvp, deviceId: string): Promise<StoredRsvp> {
  const collection = await getCollection();
  const now = new Date().toISOString();
  const document: RsvpDocument = {
    ...input,
    id: randomUUID(),
    createdAt: now,
    updatedAt: now,
    identity: identityOf(input.slug, deviceId),
  };
  await collection.insertOne(document);
  return toStoredRsvp(document);
}

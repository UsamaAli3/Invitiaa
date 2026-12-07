import "server-only";
import { MongoClient, type Db } from "mongodb";

const mongoClientKey = "inviteaMongoClientPromise";
type MongoGlobals = typeof globalThis & {
  [mongoClientKey]?: { uri: string; promise: Promise<MongoClient> };
};

function mongoClient(): Promise<MongoClient> {
  const uri = process.env.MONGODB_URI;
  if (!uri) throw new Error("MONGODB_URI is not configured");

  const globals = globalThis as MongoGlobals;
  const cached = globals[mongoClientKey];
  if (cached?.uri === uri) return cached.promise;

  const promise: Promise<MongoClient> = new MongoClient(uri).connect().catch((error: unknown) => {
    if (globals[mongoClientKey]?.promise === promise) {
      globals[mongoClientKey] = undefined;
    }
    throw error;
  });
  globals[mongoClientKey] = { uri, promise };
  return promise;
}

export async function rsvpDatabase(): Promise<Db> {
  const client = await mongoClient();
  return client.db(process.env.MONGODB_DB || "invitea");
}

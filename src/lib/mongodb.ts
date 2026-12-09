import dns from "node:dns";
import mongoose from "mongoose";

interface MongooseCache {
  conn: typeof mongoose | null;
  promise: Promise<typeof mongoose> | null;
}

declare global {
  var mongooseCache: MongooseCache | undefined;
}

const cached: MongooseCache = globalThis.mongooseCache ?? {
  conn: null,
  promise: null,
};

globalThis.mongooseCache = cached;

export function isDatabaseConfigured(): boolean {
  return Boolean(process.env.MONGODB_URI && process.env.MONGODB_URI.trim().length > 0);
}

function ensurePublicDnsForSrv(uri: string, force = false) {
  if (!uri.startsWith("mongodb+srv://")) return;
  const currentServers = dns.getServers();
  const isLoopbackOnly = currentServers.every(
    (server) => server === "127.0.0.1" || server === "::1" || server === "127.0.0.53"
  );
  if (force || isLoopbackOnly) {
    dns.setServers(["8.8.8.8", "1.1.1.1"]);
  }
}

export async function connectToDatabase(): Promise<typeof mongoose> {
  const uri = process.env.MONGODB_URI;
  if (!uri) {
    throw new Error("MONGODB_URI is not defined in environment variables.");
  }

  ensurePublicDnsForSrv(uri);

  if (cached.conn) {
    return cached.conn;
  }

  if (!cached.promise) {
    cached.promise = mongoose
      .connect(uri, {
        bufferCommands: false,
        serverSelectionTimeoutMS: 8000,
      })
      .catch(async (err: unknown) => {
        const msg = err instanceof Error ? err.message : String(err);
        if (
          uri.startsWith("mongodb+srv://") &&
          (msg.includes("querySrv") || msg.includes("ECONNREFUSED") || msg.includes("EREFUSED"))
        ) {
          ensurePublicDnsForSrv(uri, true);
          return mongoose.connect(uri, {
            bufferCommands: false,
            serverSelectionTimeoutMS: 8000,
          });
        }
        throw err;
      });
  }

  try {
    cached.conn = await cached.promise;
  } catch (error) {
    cached.promise = null;
    throw error;
  }

  return cached.conn;
}

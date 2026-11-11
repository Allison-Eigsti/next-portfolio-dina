import "server-only"
import mongoose from "mongoose";

const globalForMongoose = globalThis;

const cached =
  globalForMongoose.__portfolioMongoose ??
  (globalForMongoose.__portfolioMongoose = {
    conn: null,
    promise: null,
  });

function getMongoUri() {
  const uri = process.env.MONGO_URI?.trim();

  if (!uri) {
    throw new Error("MONGO_URI is not set. Add it to .env.local.");
  }

  return uri;
}

// Reuse one connection across hot reloads and serverless invocations.
export async function connectDB() {
  if (cached.conn) return cached.conn;

  if (!cached.promise) {
    cached.promise = mongoose
      .connect(getMongoUri(), {
        bufferCommands: false,
        maxPoolSize: 10,
        serverSelectionTimeoutMS: 10_000,
      })
      .then((mongooseInstance) => mongooseInstance.connection);
  }

  try {
    cached.conn = await cached.promise;
  } catch (error) {
    // Allow the next request to retry after a failed connection.
    cached.promise = null;
    throw error;
  }

  return cached.conn;
}

export default connectDB;

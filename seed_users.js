import mongoose from "mongoose";

// No silent localhost fallback in production: a missing variable should fail loudly.
const MONGODB_URI =
  process.env.MONGODB_URI ||
  (process.env.NODE_ENV !== "production" ? "mongodb://localhost:27017/finflow" : undefined);

if (!MONGODB_URI) {
  throw new Error("MONGODB_URI is not set. Add it in Vercel -> Settings -> Environment Variables, then redeploy.");
}

let cached = global.mongoose;
if (!cached) cached = global.mongoose = { conn: null, promise: null };

async function connectToDatabase() {
  if (cached.conn) return cached.conn;

  if (!cached.promise) {
    cached.promise = mongoose
      .connect(MONGODB_URI, { bufferCommands: false, serverSelectionTimeoutMS: 8000 })
      .then((m) => m);
  }

  try {
    cached.conn = await cached.promise;
  } catch (e) {
    cached.promise = null;
    throw e;
  }
  return cached.conn;
}

export default connectToDatabase;

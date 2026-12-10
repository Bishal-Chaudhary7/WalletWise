import mongoose from "mongoose";

const MONGODB_URI = process.env.MONGODB_URI;

if (!MONGODB_URI) {
  throw new Error("Please define MONGODB_URI in .env.local");
}

interface MongooseCache {
  conn: typeof mongoose | null;
  promise: Promise<typeof mongoose> | null;
}

declare global {
  var mongoose: MongooseCache | undefined;
}

let cached = global.mongoose;

if (!cached) {
  cached = global.mongoose = {
    conn: null,
    promise: null,
  };
}

const connectDB = async (): Promise<typeof mongoose> => {
  if (cached!.conn) {
    return cached!.conn;
  }

  if (!cached!.promise) {
    console.log("Connecting to MongoDB...");

    cached!.promise = mongoose.connect(MONGODB_URI);
  }

  try {
    cached!.conn = await cached!.promise;
    console.log("MongoDB Connected Successfully!");
  } catch (error) {
    cached!.promise = null;
    console.error("MongoDB Connection Failed:", error);
    throw error;
  }

  return cached!.conn;
};

export default connectDB;

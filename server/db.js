import { MongoClient } from "mongodb";
if (process.env.NODE_ENV === "production" && !process.env.MONGODB_URI) {
  throw new Error("Configure MONGODB_URI in the hosting environment.");
}
export const client = new MongoClient(
  process.env.MONGODB_URI || "mongodb://127.0.0.1:27017/kudosdev_mern",
  { serverSelectionTimeoutMS: 5000, maxPoolSize: 8, maxIdleTimeMS: 30000 },
);
export async function collections(db = client.db()) {
  const users = db.collection("users"),
    sessions = db.collection("sessions"),
    projects = db.collection("projects");
  await Promise.all([
    users.createIndex({ email: 1 }, { unique: true }),
    sessions.createIndex({ expires: 1 }, { expireAfterSeconds: 0 }),
    projects.createIndex({ created: -1 }),
    projects.createIndex({ owner: 1 }),
  ]);
  return { users, sessions, projects };
}

import { createApp } from "../server/app.js";
import { collections } from "../server/db.js";
import { seed } from "../server/samples.js";

let ready;
async function initialize() {
  const db = await collections();
  if (process.env.SEED_DEMO === "true") await seed(db);
  return createApp(db);
}

export default async function handler(req, res) {
  let app;
  try {
    ready ??= initialize();
    app = await ready;
  } catch (error) {
    ready = undefined;
    console.error("Database unavailable", error.name);
    res.statusCode = 503;
    res.setHeader("Content-Type", "application/json");
    return res.end(
      JSON.stringify({ error: "Database is temporarily unavailable." }),
    );
  }
  return app(req, res);
}

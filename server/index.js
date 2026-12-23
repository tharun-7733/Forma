import express from "express";
import { collections } from "./db.js";
import { createApp } from "./app.js";
const dev = process.argv.includes("--dev");
if (dev && process.env.NODE_ENV === "production")
  throw new Error("Use npm start in production.");
const app = createApp(await collections());
if (dev) {
  const { createServer } = await import("vite");
  const vite = await createServer({
    server: {
      middlewareMode: true,
      fs: { deny: [".env", ".env.*", "**/.git/**", "**/server/**"] },
    },
  });
  app.use(vite.middlewares);
} else app.use(express.static("dist"));
const port = Number(process.env.PORT || 4182);
const host = dev ? "127.0.0.1" : process.env.HOST || "127.0.0.1";
app.listen(port, host, () =>
  console.log("Forma listening on " + host + ":" + port),
);

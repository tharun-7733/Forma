import express from "express";
import { collections } from "./db.js";
import { createApp } from "./app.js";
const app = createApp(await collections());
if (process.argv.includes("--dev")) {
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
app.listen(port, "127.0.0.1", () => console.log("http://127.0.0.1:" + port));

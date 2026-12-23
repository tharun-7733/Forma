import { repositoryUrl, repositoryHint } from "../shared/repository.js";
import express from "express";
import { rateLimit } from "express-rate-limit";
import helmet from "helmet";
import { randomUUID } from "node:crypto";
import { z } from "zod";
import { auth, requireUser, publicFields } from "./auth.js";
const thumbnail = z
  .string()
  .max(400000)
  .refine((value) => {
    if (!value) return true;
    if (!value.startsWith("data:image/jpeg;base64,")) return false;
    const bytes = Buffer.from(value.slice(23), "base64");
    return (
      bytes.length > 100 &&
      bytes.readUInt16BE(0) === 0xffd8 &&
      bytes.readUInt16BE(bytes.length - 2) === 0xffd9
    );
  }, "Choose a valid JPEG thumbnail")
  .default("");
const project = z.object({
  thumbnail,
  title: z.string().trim().min(2).max(60),
  description: z.string().trim().min(10).max(1600),
  tags: z.array(z.string().trim().min(1).max(24)).min(1).max(6),
  category: z.enum([
    "Developer tools",
    "Productivity",
    "Design",
    "AI",
    "Other",
  ]),
  cover: z.enum(["wave", "mint", "orbit", "sun", "tiles", "flow"]),
  githubUrl: z
    .string()
    .trim()
    .max(500)
    .refine((v) => !v || !!repositoryUrl(v), repositoryHint)
    .transform(repositoryUrl)
    .default(""),
  url: z.union([z.literal(""), z.url({ protocol: /^https?$/ }).max(500)]),
});
export function createApp(db) {
  const { projects, users } = db;
  const app = express(),
    api = express.Router();
  app.disable("x-powered-by");
  if (process.env.NODE_ENV === "production") {
    if (process.env.VERCEL === "1" || process.env.TRUST_PROXY === "1")
      app.set("trust proxy", 1);
    app.use(helmet());
    const limit = (count, windowMs) =>
      rateLimit({
        limit: count,
        windowMs,
        standardHeaders: "draft-8",
        legacyHeaders: false,
        message: {
          error: "Too many requests. Please wait before trying again.",
        },
      });
    api.use(limit(180, 60_000));
    api.use(["/register", "/login"], limit(20, 15 * 60_000));
  }
  app.use("/api", api);
  api.get("/health", async (req, res) => {
    try {
      await projects.findOne({}, { projection: { _id: 1 }, maxTimeMS: 2000 });
      res.status(200).json({ status: "ok" });
    } catch {
      res.status(503).json({ status: "unavailable" });
    }
  });
  api.use(express.json({ limit: "430kb" }));
  api.use((req, res, next) => {
    res.set("Cache-Control", "no-store");
    if (
      ["POST", "PATCH", "PUT", "DELETE"].includes(req.method) &&
      !req.is("application/json")
    )
      return res.status(415).json({ error: "Send JSON." });
    next();
  });
  auth(api, db);
  // Resolve current display names in one query, without returning emails or voter IDs.
  async function present(rows, viewer, detail = false) {
    const ids = rows.flatMap((p) => [
      p.owner,
      ...(detail ? p.comments.map((c) => c.user) : []),
    ]);
    const authors = await users
      .find({ _id: { $in: [...new Set(ids)] } }, { projection: publicFields })
      .toArray();
    const byId = new Map(authors.map((a) => [a._id, a]));
    return rows.map(({ votes, comments, owner, ...p }) => ({
      ...p,
      // Older projects had one URL field for both repository and demo.
      ...(!p.githubUrl && repositoryUrl(p.url || "")
        ? { githubUrl: repositoryUrl(p.url), url: "" }
        : {}),
      ...(p.imageId
        ? { thumbnailUrl: "/api/thumbnails/" + p._id + "?v=" + p.imageId }
        : {}),
      author: byId.get(owner),
      kudos: votes.length,
      liked: votes.includes(viewer),
      count: comments.length,
      ...(detail
        ? {
            comments: comments.map(({ user, ...c }) => ({
              ...c,
              author: byId.get(user),
            })),
          }
        : {}),
    }));
  }
  api.get("/projects", async (req, res) => {
    const rows = await projects
      .find({}, { projection: { thumbnail: 0 } })
      .sort({ created: -1 })
      .toArray();
    res.json(await present(rows, req.user?._id));
  });
  api.get("/thumbnails/:id", async (req, res) => {
    const row = await projects.findOne(
      { _id: req.params.id },
      { projection: { thumbnail: 1 } },
    );
    if (!row?.thumbnail) return res.sendStatus(404);
    res.type("image/jpeg").send(Buffer.from(row.thumbnail.slice(23), "base64"));
  });
  function fields(body) {
    const input = project.parse(body);
    return { ...input, imageId: input.thumbnail ? randomUUID() : null };
  }
  api.post("/projects", requireUser, async (req, res) => {
    const data = {
      ...fields(req.body),
      _id: randomUUID(),
      owner: req.user._id,
      created: new Date(),
      votes: [],
      comments: [],
    };
    await projects.insertOne(data);
    res.status(201).json({ _id: data._id });
  });
  const missing = (res) =>
    res.status(404).json({ error: "Project not found." });
  api.get("/projects/:id", async (req, res) => {
    const row = await projects.findOne({ _id: req.params.id });
    if (!row) return missing(res);
    res.json((await present([row], req.user?._id, true))[0]);
  });
  api.put("/projects/:id", requireUser, async (req, res) => {
    const result = await projects.updateOne(
      { _id: req.params.id, owner: req.user._id },
      { $set: fields(req.body) },
    );
    if (!result.matchedCount) return missing(res);
    res.json({ _id: req.params.id });
  });
  api.delete("/projects/:id", requireUser, async (req, res) => {
    const result = await projects.deleteOne({
      _id: req.params.id,
      owner: req.user._id,
    });
    if (!result.deletedCount) return missing(res);
    res.json(null);
  });
  api.put("/projects/:id/kudos", requireUser, async (req, res) => {
    const { liked } = z.object({ liked: z.boolean() }).parse(req.body);
    const result = await projects.updateOne(
      { _id: req.params.id },
      { [liked ? "$addToSet" : "$pull"]: { votes: req.user._id } },
    );
    if (!result.matchedCount) return missing(res);
    res.json({ liked });
  });
  api.post("/projects/:id/comments", requireUser, async (req, res) => {
    const { text } = z
      .object({ text: z.string().trim().min(1).max(600) })
      .parse(req.body);
    const result = await projects.updateOne(
      { _id: req.params.id },
      {
        $push: {
          comments: {
            _id: randomUUID(),
            text,
            user: req.user._id,
            created: new Date(),
          },
        },
      },
    );
    if (!result.matchedCount) return missing(res);
    res.status(201).json({ ok: true });
  });
  api.use((req, res) => res.status(404).json({ error: "Unknown endpoint." }));
  api.use((err, req, res, next) => {
    if (err instanceof z.ZodError) {
      const issue = err.issues[0];
      return res
        .status(400)
        .json({ error: issue.path.join(".") + " — " + issue.message });
    }
    if (err.code === 11000)
      return res
        .status(409)
        .json({ error: "That email is already registered." });
    if (err.status === 400 || err.status === 413)
      return res.status(err.status).json({ error: "Invalid request body." });
    console.error(err.name);
    res
      .status(500)
      .json({ error: "Could not complete the request. Please try again." });
  });
  return app;
}

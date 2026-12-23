import {
  randomBytes,
  scrypt,
  timingSafeEqual,
  createHash,
  randomUUID,
} from "node:crypto";
import { promisify } from "node:util";
import { z } from "zod";
const derive = promisify(scrypt);
const digest = (value) => createHash("sha256").update(value).digest("hex");
const credentials = z.object({
  email: z.string().trim().toLowerCase().max(254).email(),
  password: z.string().min(10).max(128),
});
const name = z.string().trim().min(2).max(48);
export const publicFields = { _id: 1, name: 1, bio: 1 };
export function requireUser(req, res, next) {
  if (!req.user) return res.status(401).json({ error: "Sign in to continue." });
  next();
}
export function auth(api, { sessions, users }) {
  api.use(async (req, res, next) => {
    const cookie = req.headers.cookie
      ?.split(/;\s*/)
      .find((c) => c.startsWith("kd_session="));
    if (cookie) {
      req.sessionId = digest(cookie.slice(11));
      const session = await sessions.findOne({
        _id: req.sessionId,
        expires: { $gt: new Date() },
      });
      if (session)
        req.user = await users.findOne(
          { _id: session.user },
          { projection: publicFields },
        );
    }
    next();
  });
  api.get("/me", (req, res) => res.json(req.user || null));
  api.post(["/register", "/login"], async (req, res) => {
    const registering = req.path === "/register";
    const input = (
      registering ? credentials.extend({ name }) : credentials
    ).parse(req.body);
    let user;
    if (registering) {
      const salt = randomBytes(16).toString("hex");
      user = { _id: randomUUID(), name: input.name, bio: "" };
      await users.insertOne({
        ...user,
        email: input.email,
        salt,
        hash: (await derive(input.password, salt, 64)).toString("hex"),
      });
    } else {
      const record = await users.findOne({ email: input.email });
      const candidate = await derive(
        input.password,
        record?.salt || "missing",
        64,
      );
      if (
        !record?.hash ||
        !timingSafeEqual(candidate, Buffer.from(record.hash, "hex"))
      )
        return res
          .status(401)
          .json({ error: "Email or password is incorrect." });
      user = { _id: record._id, name: record.name, bio: record.bio };
    }
    const token = randomBytes(32).toString("hex"),
      maxAge = 7 * 86400000;
    await sessions.insertOne({
      _id: digest(token),
      user: user._id,
      expires: new Date(Date.now() + maxAge),
    });
    if (req.sessionId) await sessions.deleteOne({ _id: req.sessionId });
    res
      .cookie("kd_session", token, {
        httpOnly: true,
        sameSite: "lax",
        secure:
          process.env.NODE_ENV === "production" ||
          process.env.SECURE_COOKIE === "true",
        maxAge,
      })
      .status(registering ? 201 : 200)
      .json(user);
  });
  api.post("/logout", async (req, res) => {
    if (req.sessionId) await sessions.deleteOne({ _id: req.sessionId });
    res.clearCookie("kd_session").json(null);
  });
  api.patch("/me", requireUser, async (req, res) => {
    const changes = z
      .object({ name, bio: z.string().trim().max(240) })
      .parse(req.body);
    await users.updateOne({ _id: req.user._id }, { $set: changes });
    res.json({ ...req.user, ...changes });
  });
  api.get("/users/:id", async (req, res) => {
    const user = await users.findOne(
      { _id: req.params.id },
      { projection: publicFields },
    );
    if (!user) return res.status(404).json({ error: "Profile not found." });
    res.json(user);
  });
}

import test from "node:test";
import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
import { once } from "node:events";
import { client, collections } from "./db.js";
import { createApp } from "./app.js";
test("Forma API with MongoDB", async (t) => {
  const database = client.db("kudos_test_" + randomUUID());
  t.after(async () => {
    try {
      await database.dropDatabase();
    } finally {
      await client.close();
    }
  });
  const db = await collections(database);
  const server = createApp(db).listen(0, "127.0.0.1");
  await once(server, "listening");
  t.after(() => server.close());
  async function call(method, path, status, body, cookie = "") {
    const r = await fetch(
      "http://127.0.0.1:" + server.address().port + "/api/" + path,
      {
        method,
        body: JSON.stringify(body),
        headers: { cookie, "content-type": "application/json" },
      },
    );
    const data = await r.json();
    assert.equal(r.status, status, JSON.stringify(data));
    return { data, cookie: r.headers.get("set-cookie")?.split(";")[0] };
  }
  await t.test("readiness checks the projects collection", async () => {
    const { data } = await call("GET", "health", 200);
    assert.deepEqual(data, { status: "ok" });
  });
  const account = {
    name: "Ada",
    email: "ada@example.com",
    password: "test-password",
  };
  let owner, other, path;
  const project = {
    title: "Studio",
    description: "A studio for music",
    tags: ["React"],
    category: "Other",
    url: "https://example.com",
    cover: "wave",
  };
  await t.test("registration, duplicate emails and login", async () => {
    await call("POST", "register", 400, { ...account, password: "short" });
    await call("POST", "register", 201, account);
    await call("POST", "register", 409, account);
    await call("POST", "login", 401, {
      ...account,
      password: "incorrect-secret",
    });
    owner = (await call("POST", "login", 200, account)).cookie;
    other = (
      await call("POST", "register", 201, {
        ...account,
        email: "bob@example.com",
      })
    ).cookie;
    assert.notEqual(
      (await db.users.findOne({ email: account.email })).hash,
      account.password,
    );
  });
  await t.test("profile update and public fields", async () => {
    const { data } = await call(
      "PATCH",
      "me",
      200,
      { name: "Alice", bio: "Builder" },
      owner,
    );
    const result = await call("GET", "users/" + data._id, 200);
    assert.deepEqual(result.data, {
      name: "Alice",
      bio: "Builder",
      _id: data._id,
    });
  });
  await t.test(
    "project validation, create and owner-only changes",
    async () => {
      await call("POST", "projects", 401, project);
      await call(
        "POST",
        "projects",
        400,
        { ...project, url: "invalid" },
        owner,
      );
      path =
        "projects/" +
        (await call("POST", "projects", 201, project, owner)).data._id;
      await call("PUT", path, 404, project, other);
      await call("DELETE", path, 404, {}, other);
      await call("PUT", path, 200, { ...project, title: "Edited" }, owner);
      assert.equal(
        (await call("GET", "projects", 200)).data[0].title,
        "Edited",
      );
    },
  );
  await t.test("repository validation and legacy URLs", async () => {
    for (const githubUrl of [
      "https://github.com/owner",
      "https://example.com/owner/project",
      "https://github.com/owner/project/issues",
    ])
      await call("PUT", path, 400, { ...project, githubUrl }, owner);
    await call(
      "PUT",
      path,
      200,
      { ...project, url: "https://github.com/owner/project.git" },
      owner,
    );
    const { data } = await call("GET", path, 200);
    assert.equal(data.githubUrl, "https://github.com/owner/project");
    assert.equal(data.url, "");
  });
  await t.test("kudos are idempotent and comments persist", async () => {
    for (const liked of [true, true])
      await call("PUT", path + "/kudos", 200, { liked }, other);
    await call("POST", path + "/comments", 400, { text: "  " }, other);
    await call("POST", path + "/comments", 201, { text: "Nice!" }, other);
    const { data } = await call("GET", path, 200, undefined, other);
    assert.equal(data.kudos, 1);
    assert.equal(data.comments[0].text, "Nice!");
    await call("PUT", path + "/kudos", 200, { liked: false }, other);
    assert.equal((await db.projects.findOne({})).votes.length, 0);
  });
  await t.test("delete, logout and expired sessions", async () => {
    await call("DELETE", path, 200, {}, owner);
    await call("GET", path, 404);
    await call("POST", "logout", 200, {}, owner);
    await call("POST", "projects", 401, project, owner);
    await db.sessions.updateMany({}, { $set: { expires: new Date(0) } });
    await call("POST", "projects", 401, project, other);
  });
});

import { seed } from "./server/samples.js";

function mockApiPlugin() {
  return {
    name: "forma-mock-api",
    async configureServer(server) {
      if (server.config.server.middlewareMode) return;

      const users = new Map();
      const projects = new Map();
      const makeStore = (map) => ({
        async updateOne({ _id }, { $setOnInsert }) {
          if (!map.has(_id)) { const { email, ...pub } = $setOnInsert; map.set(_id, { _id, ...pub }); }
        },
      });
      await seed({ users: makeStore(users), projects: makeStore(projects) });

      const present = ({ votes, comments, owner, ...p }, detail = false) => ({
        ...p,
        created: p.created.toISOString(),
        author: users.get(owner),
        kudos: votes.length,
        liked: false,
        count: comments.length,
        ...(detail
          ? {
              comments: comments.map(({ user, ...c }) => ({
                ...c,
                created: c.created.toISOString(),
                author: users.get(user),
              })),
            }
          : {}),
      });

      const sendJson = (res, status, body) => {
        res.statusCode = status;
        res.setHeader("Content-Type", "application/json");
        res.end(JSON.stringify(body));
      };

      server.middlewares.use((req, res, next) => {
        const pathname = (req.url || "").split("?")[0];
        if (!pathname.startsWith("/api/")) return next();

        if (req.method === "GET" && pathname === "/api/health") {
          return sendJson(res, 200, { status: "ok", mode: "mock" });
        }
        if (req.method === "GET" && pathname === "/api/me") {
          return sendJson(res, 200, null);
        }
        if (req.method === "GET" && pathname === "/api/projects") {
          const list = [...projects.values()]
            .sort((a, b) => b.created - a.created)
            .map((p) => present(p));
          return sendJson(res, 200, list);
        }
        const detailMatch =
          req.method === "GET" && pathname.match(/^\/api\/projects\/([^/]+)$/);
        if (detailMatch) {
          const row = projects.get(decodeURIComponent(detailMatch[1]));
          return row
            ? sendJson(res, 200, present(row, true))
            : sendJson(res, 404, { error: "Project not found." });
        }
        return sendJson(res, 503, {
          error: "Backend API is not running in frontend-only mode.",
        });
      });
    },
  };
}

export default {
  plugins: [mockApiPlugin()],
};

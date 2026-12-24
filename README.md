# Forma

[Live demo](https://formaelite.vercel.app) · [Run locally](#run-locally) · [Tests](#verification) · [Code0 review](#ai-development-experience)

A MERN web application for sharing software projects and collecting feedback. A developer can publish a project without building a portfolio site. Visitors can find examples by technology, explore a creator's work and ask questions.

![Forma project gallery in Chrome](docs/explore.png)

## Features and workflow

Visitors can browse projects and read discussions without signing in. Create an account to publish, comment or give kudos. Only the author can edit or delete a project.

1. Search for **Web Audio**, open **Sonora** and select the author's name to view their projects. Clear the search or use Explore to return.
2. Select **Sign in → New here? Create an account**. Open **My projects → Edit profile** to add a bio.
3. Select **Publish project**, choose a theme or upload a JPG, PNG or WebP (up to 8 MB, cropped to 960 × 480) and enter a title, description, category and technologies. Optionally add a GitHub repository URL, a live demo URL or both. Visitors can open each link from the project details.
4. Open a project to give or remove kudos and post a comment. Sort the gallery by kudos, discussion or publication time.
5. Open your own project to edit it or confirm deletion. Sign out from **My projects**.

## Explore the interface

- Drag the 3D knot to rotate it. Keyboard users can focus the artwork, rotate with the arrow keys and press Home to reset. The playback button pauses motion. Reduced-motion preferences start the scene paused, and browsers without WebGL use a still render.
- Press **/** to focus search or select a technology tag. Switch between the grid and list using the controls next to the sort menu.
- Select a bookmark to add a project to **Saved**. These bookmarks use local browser storage, are shared across accounts on that browser and do not sync across devices.

[Project discussion](docs/detail.png) · [Narrow browser layout](docs/mobile.png)

## Technology stack

- **Frontend** — React 19, Vite, WebGL and CSS
- **Backend** — Node.js, Express 5 and Zod
- **Database** — MongoDB with the official Node.js driver and Atlas for the live demo
- **Testing** — Node’s test runner and Playwright with Chrome
- **Deployment** — Vercel for the frontend and Express function

## Run locally

Use Node.js 24 LTS, npm and MongoDB 7 or later. Run these commands in the folder containing this README. No Firebase account or Python runtime is needed.

Clone the repository and enter the project folder.

```sh
git clone https://github.com/tharun-7733/Forma.git
cd Forma
```

Start a local MongoDB service on port 27017. If you have the mongod executable but no running service, keep this command running in a separate terminal.

```sh
mkdir -p .local-db
mongod --dbpath .local-db --bind_ip 127.0.0.1 --port 27017
```

In the project folder, install dependencies and start the web application. Skip the copy command if you already have a local .env file.

```sh
npm ci
cp .env.example .env
npm run seed
npm run dev
```

Open [Forma](http://127.0.0.1:4182). The optional seed adds six fictional projects with sample discussions and kudos. Running it again skips existing sample records. Sample profiles have no login credentials.

The default MongoDB URI is `mongodb://127.0.0.1:27017/kudosdev_mern`. For Atlas, put your connection URI including a database name in `MONGODB_URI` in the ignored local .env file. The web server uses `PORT` and binds to loopback. Do not commit credentials.

For a local preview of the optimized build, stop the development server and run the following.

```sh
npm run build
npm start
```

## Deploy to Vercel

Import the repository as a Vite project. Vercel builds the React frontend into dist and routes /api requests to the Express function in api/index.js. Use a dedicated MongoDB Atlas database with an account limited to read and write operations on that database.

1. Configure the host's production environment variable `MONGODB_URI` with an Atlas connection string including the database name. Never prefix it with VITE_ or commit the value.
2. Set `SEED_DEMO=true` for the fictional examples. The sample records are inserted only when absent. Leave this setting unset to start empty.
3. Deploy, check `/api/health` for HTTP 200 and open a sample discussion over HTTPS. Run automated tests only against a disposable local database.

The API reuses one MongoDB connection pool per warm function instance. Production enables secure cookies, Helmet and per-instance request limits. Switching hosting providers may require adjusting trusted proxy settings.

## Architecture

This edition adapts the original KudosDev showcase concept with a new React interface, Express API and MongoDB persistence. It does not import data from the earlier Firestore project.

| Area | Implementation |
| --- | --- |
| Web interface | React 19, Vite, Inter and Lucide. Gallery.jsx handles discovery, Forms.jsx handles account and project forms, and Art.jsx draws six SVG covers. |
| Motion | Scene.jsx handles input and rendering. sculpture.js builds a WebGL surface by sweeping a tube around a trefoil curve. The shader computes reflections from the surface normals. |
| API | Node.js and Express 5 serve same-origin JSON under /api. Zod validates requests before writes. The browser uses fetch. |
| Accounts | auth.js uses Node's scrypt with per-account salts. A seven-day HttpOnly cookie identifies a database session. The server stores a digest of the session token and checks expiry on every request. |
| Persistence | The MongoDB Node driver manages users, sessions and projects. Email has a unique index. A TTL index cleans up expired sessions. |
| Interactions | Projects embed comments and voter IDs. Atomic set updates prevent double counting. The API resolves public author data and returns counts and the viewer's vote. |

### HTTP endpoints

| Method and path under /api | Behavior |
| --- | --- |
| GET /health | Check database readiness |
| GET /thumbnails/:id | Fetch a project’s custom JPEG cover |
| POST /register, /login, /logout | Create account, start session or invalidate session |
| GET /me, PATCH /me | Read current identity or edit display name and bio |
| GET /users/:id | Read public profile |
| GET /projects, GET /projects/:id | List projects or read one with its discussion |
| POST /projects | Publish as the current user |
| PUT /projects/:id, DELETE /projects/:id | Replace editable fields or delete, restricted to the owner |
| PUT /projects/:id/kudos | Send a boolean liked field to set or clear a vote |
| POST /projects/:id/comments | Add a text comment of up to 600 characters |

Writes require JSON. Validation failures return 400, missing authentication returns 401 and duplicate registration returns 409. Owner-only writes match both project and account IDs and return 404 when no matching record exists.

## Verification

The submission build passed `npm run build`, all eight Node test results and all six Playwright tests. The checks ran locally with a separate MongoDB database.

- **npm test** runs Node integration tests against a real MongoDB instance. The database user must be allowed to create and drop a randomly named kudos_test_ database. Only that temporary database is dropped. Tests cover account validation, login, public profile fields, ownership, project writes, repeated votes, discussion, deletion, logout and expiration.
- **npm run e2e** runs Playwright in installed Google Chrome against a running, seeded server on port 4182. Use a disposable development database. The test registers a random account, removes its test project and leaves the account in place. Other tests cover bookmarks, keyboard search, category filtering, animation controls, the WebGL fallback and gallery overflow at eleven browser widths.
- **npm run build** compiles the production frontend into dist.

## Known limitations

The gallery loads all projects and filters in the browser. Embedded discussions and voter lists suit a small demonstration dataset. Larger deployments need pagination and bounded data growth. Project views use dialogs without shareable URLs. Accounts have no email verification or password recovery. Thumbnail uploads are compressed JPEGs stored with each project. There are no live push updates. The demo assumes HTTPS at the hosting proxy. Request limits are per process and there is no content moderation.

## AI development experience

Forma is a MERN application where developers publish projects and manage public profiles. Code0 reviewed three backend workflows in VS Code and proposed a test for each. Codex ran the integration tests separately against a temporary MongoDB database. Codex also assisted with implementation and test automation.

### 1. Session expiry and authentication

**Code0 contribution.** Could an expired session still authorize a request while MongoDB waits to delete it? Code0 traced the Express middleware and identified the expiry check that runs whenever the application looks up a session.

**Independent verification.** The test set the session expiry time in the past, then attempted to publish a project. A separate check repeated the publish request after logout.

**Outcome.** Both requests returned HTTP 401. The middleware checks the expiry time directly, so it does not depend on the timing of MongoDB’s background cleanup.

### 2. Project ownership and API permissions

**Code0 contribution.** Code0 identified the two conditions that must match before MongoDB updates or deletes a project. It suggested testing the same project with two accounts to distinguish signing in from having permission to edit.

**Independent verification.** Account A created a project. Account B tried to edit it and then delete it. Both requests returned HTTP 404. Account A then changed the title to “Edited” and retrieved the project list.

**Outcome.** The list showed the new title. The owner could still update the project after both requests from the second account failed.

### 3. Public profile data and MongoDB field selection

**Code0 contribution.** Code0 explained how the MongoDB query selects the fields visible to visitors. It recommended comparing the entire public response with the expected object so that an extra field would cause the test to fail.

**Independent verification.** The test updated the display name to “Alice” and the biography to “Builder” through PATCH /api/me. It then requested the public profile without signing in and checked every field in the response.

**Outcome.** The public endpoint returned HTTP 200 with exactly three fields, the account ID, name and biography. Both edits appeared, and the response contained no email or password data.

[Reproduce the three checks](docs/CODE0.md)

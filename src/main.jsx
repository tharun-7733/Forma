import React, { useEffect, useState } from "react";
import { createRoot } from "react-dom/client";
import {
  Github,
  ExternalLink,
  Plus,
  Heart,
  MessageCircle,
  Compass,
  Folder,
  Bookmark,
} from "lucide-react";
import { Avatar, Modal } from "./Common";
import { Gallery } from "./Gallery";
import { api } from "./api";
import "@fontsource-variable/inter/index.css";
import "./style.css";
import { Cover } from "./Art";
import { Account, Editor } from "./Forms";
function readSaved() {
  try {
    const ids = JSON.parse(localStorage.getItem("forma.saved") || "[]");
    return Array.isArray(ids) ? ids : [];
  } catch {
    return [];
  }
}
function App() {
  const [saved, setSaved] = useState(readSaved);
  const [savedOnly, setSavedOnly] = useState(false);
  function toggleSaved(id) {
    const next = saved.includes(id)
      ? saved.filter((item) => item !== id)
      : [...saved, id];
    try {
      localStorage.setItem("forma.saved", JSON.stringify(next));
    } catch {
      setError("Allow browser storage to save projects.");
      return;
    }
    setSaved(next);
  }
  function bookmark(p) {
    const active = saved.includes(p._id);
    const label = (active ? "Unsave " : "Save ") + p.title;
    return (
      <button
        className="bookmark"
        aria-label={label}
        title={label}
        aria-pressed={active}
        onClick={() => toggleSaved(p._id)}
      >
        <Bookmark size={17} fill={active ? "currentColor" : "none"} />
      </button>
    );
  }
  const [me, setMe] = useState(null),
    [profile, setProfile] = useState(null);
  const [projects, setProjects] = useState(null),
    [selected, setSelected] = useState(null);
  const [modal, setModal] = useState(""),
    [intent, setIntent] = useState("");
  const [busy, setBusy] = useState(false),
    [error, setError] = useState("");
  const mine = !!me && profile?._id === me._id;
  function open(page = "") {
    setError("");
    setModal(page);
  }
  function navigate(user = null, collection = false) {
    setSavedOnly(collection);
    setProfile(user);
    open();
    window.scrollTo(0, 0);
  }
  async function run(fn) {
    if (busy) return;
    setBusy(true);
    setError("");
    try {
      await fn();
    } catch (e) {
      setError(e.message);
    } finally {
      setBusy(false);
    }
  }
  async function refresh() {
    setProjects(await api("projects"));
  }
  function load() {
    run(async () => {
      setMe(await api("me"));
      await refresh();
    });
  }
  useEffect(load, []);
  function authenticate(next = "") {
    setIntent(next);
    open("login");
  }
  function detail(id) {
    run(async () => {
      setSelected(await api("projects/" + id));
      open("detail");
    });
  }
  async function syncDetail(id) {
    setSelected(await api("projects/" + id));
    await refresh();
  }
  function like(p) {
    if (!me) return authenticate(p._id);
    run(async () => {
      await api("projects/" + p._id + "/kudos", "PUT", { liked: !p.liked });
      if (modal) await syncDetail(p._id);
      else await refresh();
    });
  }
  function submit(event, action) {
    event.preventDefault();
    const form = event.currentTarget,
      data = Object.fromEntries(new FormData(form));
    run(async () => {
      if (action === "login" || action === "register") {
        const user = await api(action, "POST", data);
        setMe(user);
        await refresh();
        if (intent === "mine") navigate(user);
        else if (intent === "new") open("new");
        else if (intent) {
          setSelected(await api("projects/" + intent));
          open("detail");
        } else open();
      } else if (action === "profile") {
        const updated = await api("me", "PATCH", data);
        setMe(updated);
        navigate(updated);
        await refresh();
      } else if (action === "save") {
        data.tags = [
          ...new Set(
            data.tags
              .split(",")
              .map((s) => s.trim())
              .filter(Boolean),
          ),
        ];
        const edit = modal === "edit";
        const result = await api(
          edit ? "projects/" + selected._id : "projects",
          edit ? "PUT" : "POST",
          data,
        );
        navigate(me);
        await syncDetail(result._id);
        open("detail");
      } else if (action === "comment") {
        await api("projects/" + selected._id + "/comments", "POST", data);
        form.reset();
        await syncDetail(selected._id);
      }
    });
  }
  function author(user) {
    return (
      <button className="author" onClick={() => navigate(user)}>
        <Avatar user={user} />
        {user.name}
      </button>
    );
  }
  function stats(p) {
    return (
      <div className="stats">
        <button
          disabled={busy}
          aria-label={p.liked ? "Remove kudos" : "Give kudos"}
          aria-pressed={p.liked}
          onClick={() => like(p)}
        >
          <Heart fill={p.liked ? "currentColor" : "none"} />
          {p.kudos}
        </button>
        <button
          aria-label="Discussion"
          onClick={() =>
            modal
              ? document.getElementById("discussion")?.scrollIntoView()
              : detail(p._id)
          }
        >
          <MessageCircle />
          {p.count}
        </button>
      </div>
    );
  }
  function tags(p, filter) {
    return (
      <div className="tags">
        {p.tags.map((t) =>
          filter ? (
            <button
              key={t}
              aria-label={"Search for " + t}
              onClick={() => filter(t)}
            >
              {t}
            </button>
          ) : (
            <span key={t}>{t}</span>
          ),
        )}
      </div>
    );
  }
  const alert = error && <p role="alert">{error}</p>;
  return (
    <>
      <header>
        <div className="wrap bar">
          <button className="brand" onClick={() => navigate()}>
            <img src="/forma.svg" alt="" width="35" height="35" />
            Forma
          </button>
          <nav>
            <button
              className={!profile && !savedOnly ? "active" : ""}
              onClick={() => navigate()}
            >
              <Compass size={17} />
              Explore
            </button>
            <button
              className={mine ? "active" : ""}
              onClick={() => (me ? navigate(me) : authenticate("mine"))}
            >
              <Folder size={17} />
              My projects
            </button>
            <button
              className={savedOnly ? "active" : ""}
              onClick={() => navigate(null, true)}
            >
              <Bookmark size={16} />
              Saved
            </button>
          </nav>
          <div className="actions">
            {me ? (
              <button aria-label="My profile" onClick={() => navigate(me)}>
                <Avatar user={me} />
              </button>
            ) : (
              <button onClick={() => authenticate()}>Sign in</button>
            )}
            <button
              className="primary"
              onClick={() => (me ? open("new") : authenticate("new"))}
            >
              <Plus size={18} />
              Publish project
            </button>
          </div>
        </div>
      </header>
      <main className="wrap">
        {!modal && alert}
        <Gallery
          key={profile?._id || (savedOnly ? "saved" : "all")}
          explore={() => navigate()}
          savedOnly={savedOnly}
          saved={saved}
          bookmark={bookmark}
          {...{
            profile,
            mine,
            open,
            projects,
            detail,
            author,
            stats,
            tags,
            error,
            load,
          }}
          logout={() =>
            run(async () => {
              await api("logout", "POST");
              setMe(null);
              navigate();
              await refresh();
            })
          }
        />{" "}
      </main>
      {modal && (
        <Modal
          key={modal}
          close={() => {
            if (!busy) open();
          }}
        >
          {["login", "register"].includes(modal) && (
            <Account
              register={modal === "register"}
              {...{ open, busy, submit }}
            />
          )}
          {["new", "edit"].includes(modal) && (
            <Editor
              project={modal === "edit" ? selected : undefined}
              {...{ submit, busy }}
            />
          )}
          {modal === "profile" && (
            <>
              <h2>Edit profile</h2>
              <form onSubmit={(e) => submit(e, "profile")}>
                <label>
                  Display name
                  <input
                    required
                    name="name"
                    defaultValue={me.name}
                    minLength="2"
                    maxLength="48"
                  />
                </label>
                <label>
                  Bio
                  <textarea name="bio" defaultValue={me.bio} maxLength="240" />
                </label>
                <button disabled={busy} className="primary">
                  Save profile
                </button>
              </form>
            </>
          )}
          {modal === "detail" && (
            <>
              <h2>{selected.title}</h2>
              <div className="art">
                <Cover project={selected} />
                {bookmark(selected)}
              </div>
              <footer>
                {author(selected.author)}
                {stats(selected)}
              </footer>
              <p className="description">{selected.description}</p>
              {tags(selected)}
              {(selected.githubUrl || selected.url) && (
                <div className="project-links">
                  {selected.githubUrl && (
                    <a
                      className="outline"
                      href={selected.githubUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      <Github size={17} />
                      View on GitHub
                    </a>
                  )}
                  {selected.url && (
                    <a
                      className="outline"
                      href={selected.url}
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      <ExternalLink size={17} />
                      Live demo
                    </a>
                  )}
                </div>
              )}
              {me?._id === selected.author._id && (
                <div className="manage">
                  <button className="outline" onClick={() => open("edit")}>
                    Edit project
                  </button>
                  <button className="danger" onClick={() => open("delete")}>
                    Delete project
                  </button>
                </div>
              )}
              <h3 id="discussion">Discussion ({selected.count})</h3>
              {selected.comments.map((c) => (
                <div className="comment" key={c._id}>
                  {author(c.author)}
                  <p>{c.text}</p>
                </div>
              ))}
              {me ? (
                <form onSubmit={(e) => submit(e, "comment")}>
                  <textarea
                    aria-label="Comment"
                    name="text"
                    required
                    maxLength="600"
                    placeholder="Add a comment…"
                  />
                  <button className="primary" disabled={busy}>
                    Post comment
                  </button>
                </form>
              ) : (
                <button
                  className="link"
                  onClick={() => authenticate(selected._id)}
                >
                  Sign in to comment
                </button>
              )}
            </>
          )}
          {modal === "delete" && (
            <>
              <h2>Delete {selected.title}?</h2>
              <p>This permanently removes the project and its comments.</p>
              <div className="manage">
                <button onClick={() => open("detail")}>Cancel</button>
                <button
                  className="danger"
                  disabled={busy}
                  onClick={() =>
                    run(async () => {
                      await api("projects/" + selected._id, "DELETE");
                      open();
                      await refresh();
                    })
                  }
                >
                  Confirm deletion
                </button>
              </div>
            </>
          )}
          {alert}
        </Modal>
      )}
    </>
  );
}
createRoot(document.getElementById("root")).render(<App />);

import React, { useEffect, useRef, useState } from "react";
import {
  Search,
  ArrowUpRight,
  ChevronDown,
  LogOut,
  ArrowDownWideNarrow,
  LayoutGrid,
  List,
  Shapes,
  CodeXml,
  Layers,
  PenTool,
  Sparkles,
  Ellipsis,
  X,
  Compass,
} from "lucide-react";
import { flushSync } from "react-dom";
import { Avatar } from "./Common";
import { Cover } from "./Art";
import { Scene } from "./Scene";
import { categories } from "./Forms";

// Let the browser interpolate each existing card into its new position.
// The same controls work synchronously without View Transitions.
function arrange(change) {
  if (
    !document.startViewTransition ||
    matchMedia("(prefers-reduced-motion: reduce)").matches
  ) {
    change();
    return;
  }
  document.startViewTransition(() => flushSync(change));
}

const icons = [Shapes, CodeXml, Layers, PenTool, Sparkles, Ellipsis];
function lightCover(e) {
  if (
    e.pointerType !== "mouse" ||
    matchMedia("(prefers-reduced-motion: reduce)").matches
  )
    return;
  const cover = e.currentTarget;
  const rect = cover.getBoundingClientRect();
  const x = (e.clientX - rect.left) / rect.width,
    y = (e.clientY - rect.top) / rect.height;
  cover.style.setProperty("--mx", x * 100 + "%");
  cover.style.setProperty("--my", y * 100 + "%");
  cover.style.setProperty("--dx", (x - 0.5) * 18 + "px");
  cover.style.setProperty("--dy", (y - 0.5) * 12 + "px");
}
function SearchBox({ search, setSearch }) {
  const input = useRef(null);
  useEffect(() => {
    function shortcut(e) {
      if (
        e.key === "/" &&
        !e.metaKey &&
        !e.ctrlKey &&
        !e.altKey &&
        !document.querySelector("dialog[open]") &&
        !e.target.matches("input, textarea, select")
      ) {
        e.preventDefault();
        input.current.focus();
      }
    }
    window.addEventListener("keydown", shortcut);
    return () => window.removeEventListener("keydown", shortcut);
  }, []);
  return (
    <div className="search">
      <Search size={19} />
      <input
        ref={input}
        type="search"
        aria-label="Search projects"
        placeholder="Search projects, creators, or technologies"
        value={search}
        onChange={(e) => setSearch(e.target.value)}
      />
      {search ? (
        <button
          aria-label="Clear search"
          onClick={() => {
            setSearch("");
            input.current.focus();
          }}
        >
          <X size={17} />
        </button>
      ) : (
        <kbd>/</kbd>
      )}
    </div>
  );
}
export function Gallery({
  profile,
  mine,
  open,
  logout,
  projects,
  detail,
  author,
  stats,
  tags,
  error,
  load,
  savedOnly,
  saved,
  bookmark,
  explore,
}) {
  const [search, setSearch] = useState(""),
    [category, setCategory] = useState("All"),
    [sort, setSort] = useState("Newest"),
    [list, setList] = useState(false);
  const filtered = (projects || []).filter(
    (p) =>
      (!profile || profile._id === p.author._id) &&
      (!savedOnly || saved.includes(p._id)) &&
      (category === "All" || category === p.category) &&
      [p.title, p.description, p.author.name, ...p.tags]
        .join(" ")
        .toLowerCase()
        .includes(search.trim().toLowerCase()),
  );
  if (sort === "Most kudos") filtered.sort((a, b) => b.kudos - a.kudos);
  if (sort === "Most discussed") filtered.sort((a, b) => b.count - a.count);
  const searching = search.trim() || category !== "All";
  const box = <SearchBox {...{ search, setSearch }} />;
  return (
    <>
      {profile ? (
        <section className="profile">
          <Avatar user={profile} />
          <div>
            <h1>{profile.name}</h1>
            <p>{profile.bio || "Forma member"}</p>
          </div>
          {mine && (
            <div className="actions">
              <button className="outline" onClick={() => open("profile")}>
                Edit profile
              </button>
              <button onClick={logout}>
                <LogOut size={17} />
                Sign out
              </button>
            </div>
          )}
        </section>
      ) : savedOnly ? (
        <section className="collection">
          <div>
            <h1>Saved projects</h1>
            <p>Bookmarks on this browser</p>
          </div>
          {box}
        </section>
      ) : (
        <section className="hero">
          <div className="intro">
            <div className="eyebrow">
              <span />
              Developer showcase
            </div>
            <h1>
              Explore <em>projects.</em>
            </h1>
            <p>
              Discover what developers are building and share your own work.
            </p>
            {box}
          </div>
          <Scene />
        </section>
      )}
      {profile && box}
      <div className="tools">
        <label className="category">
          <select
            aria-label="Filter by category"
            value={category}
            onChange={(e) => {
              const value = e.target.value;
              arrange(() => setCategory(value));
            }}
          >
            <option value="All">All categories</option>
            {categories.map((c) => (
              <option key={c}>{c}</option>
            ))}
          </select>
        </label>
        <div className="filters">
          {["All", ...categories].map((c, i) => {
            const Icon = icons[i];
            return (
              <button
                key={c}
                aria-pressed={category === c}
                onClick={() => arrange(() => setCategory(c))}
              >
                <Icon size={16} />
                {c}
              </button>
            );
          })}
        </div>
        <div className="sort">
          <ArrowDownWideNarrow size={16} />
          {sort}
          <ChevronDown size={14} />
          <select
            aria-label="Sort projects"
            value={sort}
            onChange={(e) => {
              const value = e.target.value;
              arrange(() => setSort(value));
            }}
          >
            {["Newest", "Most kudos", "Most discussed"].map((o) => (
              <option key={o}>{o}</option>
            ))}
          </select>
        </div>
        <div className="modes">
          <button
            aria-label="Grid view"
            aria-pressed={!list}
            onClick={() => arrange(() => setList(false))}
          >
            <LayoutGrid size={17} />
          </button>
          <button
            aria-label="List view"
            aria-pressed={list}
            onClick={() => arrange(() => setList(true))}
          >
            <List size={19} />
          </button>
        </div>
      </div>
      {!projects ? (
        error ? (
          <button onClick={load}>Retry</button>
        ) : (
          <div
            className="grid loading"
            aria-label="Loading projects"
            role="status"
          >
            <i />
            <i />
            <i />
          </div>
        )
      ) : !filtered.length ? (
        <section className="empty">
          <h2>
            {searching
              ? "No matching projects"
              : mine
                ? "No projects here yet"
                : savedOnly
                  ? "No saved projects yet"
                  : "No projects yet"}
          </h2>
          {searching ? (
            <button
              className="link"
              onClick={() => {
                setSearch("");
                setCategory("All");
              }}
            >
              Clear filters
            </button>
          ) : savedOnly ? (
            <>
              <p>Use the bookmark on a project to save it here.</p>
              <button className="link" onClick={explore}>
                <Compass size={17} />
                Explore projects
              </button>
            </>
          ) : (
            <p>Publish a project to share it with the community.</p>
          )}
        </section>
      ) : (
        <div className={"grid" + (list ? " list" : "")}>
          {filtered.map((p, i) => (
            <article
              key={p._id}
              style={{
                "--delay": Math.min(i, 5) * 55 + "ms",
                viewTransitionName: "project-" + p._id,
              }}
            >
              <div className="art">
                <button
                  className="preview"
                  onPointerMove={lightCover}
                  aria-label={"Open " + p.title}
                  onClick={() => detail(p._id)}
                >
                  <Cover project={p} />
                </button>
                {bookmark(p)}
              </div>
              <section>
                <div className="meta">
                  <button className="title" onClick={() => detail(p._id)}>
                    {p.title}
                    <ArrowUpRight size={17} />
                  </button>
                  {stats(p)}
                </div>
                <p>{p.description}</p>
                {tags(p, (tag) => {
                  setSearch(tag);
                  document.querySelector(".search input")?.focus();
                })}
                <footer>
                  {author(p.author)}
                  <span>{p.category}</span>
                </footer>
              </section>
            </article>
          ))}
        </div>
      )}
    </>
  );
}

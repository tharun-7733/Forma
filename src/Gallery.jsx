import React, { useState } from "react";
import {
  Search,
  ArrowUpRight,
  ChevronDown,
  LogOut,
  SlidersHorizontal,
} from "lucide-react";
import { Avatar } from "./Common";
import { Cover, HeroArt } from "./Art";
import { categories } from "./Forms";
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
}) {
  const [search, setSearch] = useState(""),
    [category, setCategory] = useState("All"),
    [sort, setSort] = useState("Newest");
  const filtered = (projects || []).filter(
    (p) =>
      (!profile || profile._id === p.author._id) &&
      (category === "All" || category === p.category) &&
      [p.title, p.description, p.author.name, ...p.tags]
        .join(" ")
        .toLowerCase()
        .includes(search.trim().toLowerCase()),
  );
  if (sort === "Most kudos") filtered.sort((a, b) => b.kudos - a.kudos);
  if (sort === "Most discussed") filtered.sort((a, b) => b.count - a.count);
  return (
    <>
      {" "}
      {profile ? (
        <section className="profile">
          <Avatar user={profile} />
          <div>
            <h1>{profile.name}</h1>
            <p>{profile.bio || "KudosDev member"}</p>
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
      ) : (
        <section className="hero">
          <HeroArt />
          <h1>
            Explore projects<span>.</span>
          </h1>
          <p>Discover what developers are building and give kudos.</p>
          <div className="search">
            <Search size={20} />
            <input
              type="search"
              aria-label="Search projects"
              placeholder="Search projects, creators, or technologies"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
        </section>
      )}
      <div className="tools">
        <label className="category">
          <select
            aria-label="Filter by category"
            value={category}
            onChange={(e) => setCategory(e.target.value)}
          >
            <option value="All">All categories</option>
            {categories.map((c) => (
              <option key={c}>{c}</option>
            ))}
          </select>
        </label>{" "}
        <div className="filters">
          {["All", ...categories].map((c) => (
            <button
              key={c}
              aria-pressed={category === c}
              onClick={() => setCategory(c)}
            >
              {c}
            </button>
          ))}
        </div>
        <div className="sort">
          <SlidersHorizontal size={15} />
          {sort}
          <ChevronDown size={15} />
          <select
            aria-label="Sort projects"
            value={sort}
            onChange={(e) => setSort(e.target.value)}
          >
            {["Newest", "Most kudos", "Most discussed"].map((o) => (
              <option key={o}>{o}</option>
            ))}
          </select>
        </div>
      </div>
      {!projects ? (
        <p>
          {error ? <button onClick={load}>Retry</button> : "Loading projects…"}
        </p>
      ) : !filtered.length ? (
        <section className="empty">
          <h2>{mine ? "No projects here yet" : "No matching projects"}</h2>
          {search || category !== "All" ? (
            <button
              className="link"
              onClick={() => {
                setSearch("");
                setCategory("All");
              }}
            >
              Clear filters
            </button>
          ) : (
            <p>Publish a project to share it with the community.</p>
          )}
        </section>
      ) : (
        <div className="grid">
          {filtered.map((p) => (
            <article key={p._id}>
              <button
                className="preview"
                aria-label={"Open " + p.title}
                onClick={() => detail(p._id)}
              >
                <Cover project={p} />
              </button>
              <section>
                <button className="title" onClick={() => detail(p._id)}>
                  {p.title}
                  <ArrowUpRight size={18} />
                </button>
                <p>{p.description}</p>
                {tags(p)}
                <footer>
                  {author(p.author)}
                  {stats(p)}
                </footer>
              </section>
            </article>
          ))}
        </div>
      )}
    </>
  );
}

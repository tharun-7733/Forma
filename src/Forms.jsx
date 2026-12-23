import { repositoryUrl, repositoryHint } from "../shared/repository.js";
import React, { useState } from "react";
import { Thumbnail } from "./Thumbnail";
export const categories = [
  "Developer tools",
  "Productivity",
  "Design",
  "AI",
  "Other",
];
export function Account({ register, open, submit, busy }) {
  return (
    <>
      <h2>{register ? "Create your account" : "Welcome back"}</h2>
      <form onSubmit={(e) => submit(e, register ? "register" : "login")}>
        {register && (
          <label>
            Display name
            <input
              required
              name="name"
              minLength="2"
              maxLength="48"
              autoComplete="name"
            />
          </label>
        )}
        <label>
          Email
          <input required type="email" name="email" autoComplete="email" />
        </label>
        <label>
          Password
          <input
            required
            type="password"
            minLength="10"
            maxLength="128"
            placeholder="At least 10 characters"
            name="password"
            autoComplete={register ? "new-password" : "current-password"}
          />
        </label>
        <button className="primary" disabled={busy}>
          {register ? "Create account" : "Sign in"}
        </button>
      </form>
      <button
        className="link"
        onClick={() => open(register ? "login" : "register")}
      >
        {register ? "Already a member? Sign in" : "New here? Create an account"}
      </button>
    </>
  );
}
export function Editor({ project = {}, submit, busy }) {
  const [processing, setProcessing] = useState(false);
  const [title, setTitle] = useState(project.title || "");
  return (
    <>
      <h2>{project._id ? "Edit project" : "Publish a project"}</h2>
      <form
        onSubmit={(e) => (processing ? e.preventDefault() : submit(e, "save"))}
      >
        <Thumbnail
          project={project}
          title={title}
          processing={processing}
          setProcessing={setProcessing}
        />
        <label>
          Project name
          <input
            required
            name="title"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            minLength="2"
            maxLength="60"
          />
        </label>
        <label>
          Description
          <textarea
            required
            minLength="10"
            maxLength="1600"
            name="description"
            defaultValue={project.description}
            placeholder="What problem does it solve?"
          />
        </label>
        <label>
          Category
          <select name="category" defaultValue={project.category}>
            {categories.map((c) => (
              <option key={c}>{c}</option>
            ))}
          </select>
        </label>
        <label>
          Technologies (1–6, comma separated)
          <input
            required
            name="tags"
            defaultValue={project.tags?.join(", ")}
            placeholder="React, Node.js, MongoDB"
          />
        </label>
        <label>
          GitHub repository (optional)
          <input
            type="url"
            name="githubUrl"
            maxLength={500}
            defaultValue={project.githubUrl || ""}
            placeholder="https://github.com/owner/project"
            onChange={({ target }) =>
              target.setCustomValidity(
                target.value && !repositoryUrl(target.value)
                  ? repositoryHint
                  : "",
              )
            }
          />
        </label>
        <label>
          Live demo URL (optional)
          <input
            type="url"
            name="url"
            defaultValue={project.url}
            placeholder="https://"
          />
        </label>
        <button className="primary" disabled={busy || processing}>
          {project._id ? "Save changes" : "Publish project"}
        </button>
      </form>
    </>
  );
}

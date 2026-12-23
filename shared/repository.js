// Accept GitHub repository roots, including clone links and trailing slashes.
export function repositoryUrl(value) {
  const parts =
    /^https?:\/\/(?:www\.)?github\.com\/([a-z0-9][a-z0-9-]{0,38})\/([a-z0-9_.-]{1,104})\/?(?:[?#].*)?$/i.exec(
      value.trim(),
    );
  if (!parts) return "";
  const repo = parts[2].replace(/\.git$/i, "");
  if (!repo || repo === "." || repo === ".." || repo.length > 100) return "";
  return "https://github.com/" + parts[1] + "/" + repo;
}
export const repositoryHint =
  "Enter a repository URL like https://github.com/owner/project";

# Forma development review

[Read the three Code0 activities and results](../README.md#ai-development-experience)

## Review method

The Code0 chat in VS Code used its Codex provider. The initial folder lookup failed, so the follow-up supplied short inline excerpts and a description of the repository URL pattern. The review covered existing behavior. Code0 did not change the files or run the verification tests.

## Reproduce the checks

Follow the [local setup](../README.md#run-locally) first. Use a local test database and keep production credentials out of the workspace.

### GitHub links

Run this command in the repository root. It prints the normalized repository URL followed by an empty string.

```sh
node --input-type=module -e '
import { repositoryUrl } from "./shared/repository.js"
for (const suffix of [".git", "/issues/1"]) {
  console.log(JSON.stringify(repositoryUrl("https://github.com/tharun-7733/Forma" + suffix)))
}'
```

### Votes

Run `npm test` and locate the test named “kudos are idempotent and comments persist” in [server/api.test.js](../server/api.test.js). Compare the API count after two requests with the stored votes array after withdrawal.

### Thumbnails

In [src/Thumbnail.jsx](../src/Thumbnail.jsx), the larger of the width and height scale factors determines the size. For a 1,000-pixel square the larger factor is 0.96. The vertical offset is (480 − 960) / 2, or −240 pixels.

Run `npm run e2e` with the seeded local app running. The publishing test uploads a PNG, checks the saved image width, edits the title and then switches back to a theme.

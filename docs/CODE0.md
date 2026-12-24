# Forma backend verification

[Code0 development report](../README.md#ai-development-experience)

Code0 in VS Code used the Codex provider to review three inline excerpts. The review focused on application behavior, API testing and MongoDB queries. The extension suggested checks without editing the application or running the tests.

## Reproduce the checks

Follow the [local setup](../README.md#run-locally). Use a local MongoDB instance with permission to create and drop a temporary database. Run `npm test` from the repository root. The [integration suite](../server/api.test.js) starts Express on a temporary port and removes its test database afterward.

| Workflow | Implementation | Expected result |
| --- | --- | --- |
| Session expiry | [Authentication middleware](../server/auth.js) and [TTL index](../server/db.js) | Publishing after logout or expiry returns 401. |
| Project ownership | [Project update and deletion](../server/app.js) | A second account receives 404 for both writes. The owner can still edit the project and retrieve the new title. |
| Public profile | [Profile routes and public field selection](../server/auth.js) | After an edit, the public response contains exactly `_id`, `name` and `bio` with the updated values. |

All three checks passed in a local run against a temporary MongoDB database.

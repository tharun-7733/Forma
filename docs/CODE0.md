# Code0 development worksheet

Open just the KudosDev-MERN folder in VS Code. Use the installed Code0 extension for three to five real development activities. Keep connection strings, local environment files, database files and personal data out of prompts. These are suggested tasks, not evidence of completed work.

## 1. Trace the publication workflow

> Follow a new project from Editor in src/Forms.jsx through src/main.jsx and src/api.js into server/app.js. Explain where author identity is assigned, which inputs are normalized and what the browser shows when validation fails. Suggest one focused usability improvement.

Independently publish one project, then try a comma-only technology list. Compare the browser's Network panel with the validation schema. Explain why a project cannot be published under an arbitrary author ID.

## 2. Improve validation feedback

> In src/Forms.jsx, suggest a small accessible inline check for a comma-separated list of one to six nonempty technologies with at most 24 characters each. Preserve server validation and match the deduplication behavior of src/main.jsx. Explain the proposed change.

Try blank tokens, duplicates, six distinct items, seven items and a 25-character item. Check that a valid project still saves. Record what you changed or declined and why.

## 3. Check MongoDB vote behavior

> Explain the MongoDB update operators in the kudos route in server/app.js. Propose an integration assertion in server/api.test.js for two separate signed-in accounts voting on one project, followed by one removing its vote.

Run npm test. Check that two distinct votes yield two kudos, a repeated vote keeps the count unchanged and one removal leaves one vote. Compare the API count with the stored voter list in the test database.

## 4. Extend the desktop browser workflow

> Read tests/showcase.spec.js and src/Gallery.jsx. Propose a Playwright test that searches for an unmatched technology, verifies the empty state, clears the filters and verifies the seeded gallery returns. Prefer accessible locators.

Run npm run e2e with the seeded app running, then repeat the interaction manually in Chrome. Check the search field and project list after clearing the filters.

## What to record in README.md

For each activity that actually took place, write a short first-person summary with the following information.

- What problem did I give Code0 and which files were involved?
- What did Code0 suggest? What did I accept, modify or reject, and why?
- What did I check myself? Include the command or manual input, expected behavior and observed result.
- What changed in the final implementation or in my understanding?

After completing the entries, remove the pending language and any unused prompts from the submission. Run the build and both test suites again after edits.

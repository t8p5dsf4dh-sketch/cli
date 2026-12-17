# Calibre CLI repository instructions

## Project context

- This repository contains Calibre's Node.js API and CLI. It uses ES modules (`"type": "module"`), requires Node.js 20 or newer, and exposes the API from `index.js`.
- `src/api/` contains GraphQL-backed API modules. `src/cli/` contains yargs CLI commands and formatting/output code. Shared CLI/API helpers are in `src/utils/`; terminal views and formatters are in `src/views/`.
- Prefer existing modules and patterns over introducing new abstractions. The public API and CLI must remain consistent.

## Working agreements

- Keep changes focused and make the smallest complete change that satisfies the request.
- Preserve existing behavior unless the task explicitly requires a behavior change.
- Do not overwrite or revert unrelated working-tree changes. Inspect `git status` before editing and leave unrelated changes untouched.
- Follow the repository's formatting: no semicolons, single quotes, no trailing commas, and 2-space indentation.
- Use ES module imports/exports. Match the naming and export style of nearby modules.
- Do not add dependencies unless necessary; if one is required, update the appropriate manifest and lockfile and explain why.
- Never commit API tokens or other secrets. Do not add real account data to fixtures or tests.

## Code locations

- Add or update public Node API exports in `index.js` and implement the corresponding module under `src/api/`.
- API modules normally send GraphQL operations through `src/api/graphql.js`. Keep operation definitions and API response mapping in the API module unless there is an established shared helper.
- CLI command modules under `src/cli/**` expose yargs `command`, `describe`, `builder`, and `handler` exports. Grouped commands are assembled by modules such as `src/cli/site.js`, `src/cli/synthetic.js`, and `src/cli-commands.js`.
- Put reusable CLI options/helpers in `src/utils/cli.js` or another appropriate `src/utils/` module.
- Put reusable terminal presentation and formatting in `src/views/` or `src/utils/formatters/`, not in API modules.
- Keep API modules independent of CLI presentation concerns; CLI modules may format API results for human output and JSON output.
- If CLI commands change, update `CLI_COMMANDS.md` using `npm run generate-cli-md`.

## CLI and API changes

- Validate yargs options and required positional arguments in `builder`; prefer established `options` helpers.
- Preserve existing command names, aliases, JSON behavior, and human-readable output where possible.
- Support the existing `--json` convention for machine-readable CLI output.
- Keep errors compatible with established handling; use `src/utils/api-error.js` or the existing command pattern rather than printing ad hoc error text.
- Update public exports and relevant documentation when adding or changing public API methods or CLI commands.
- For CLI command additions or renames, check command registration and nested command composition, not only the leaf module.

## Tests

- Tests use Jest 30, ES modules, and files matching `__tests__/**/*.test.js`.
- Add or update focused tests alongside the nearest existing test area:
  - CLI behavior in `__tests__/cli/`
  - API/public behavior in `__tests__/index.test.js` or the relevant existing test file
  - utilities in `__tests__/utils/`
  - views/formatting in `__tests__/views/`
- Prefer exercising existing helpers and fixtures over mocking implementation details.
- Update snapshots only when intentional output changes, and inspect snapshot diffs.
- Run the smallest relevant test first, then broader checks for shared changes.

Common commands:

- `npm test -- <test-file>` - run a focused Jest file.
- `npm test` - run the Jest suite.
- `npm run lint` - run ESLint.
- `npm run build` - clean `dist/` and produce the CommonJS bundle.
- `npm run generate-cli-md` - regenerate `CLI_COMMANDS.md` after CLI command changes.

Do not assume test, lint, or build success from inspection alone. Report which commands were run and their results.

## Verification

- For API/CLI behavior changes, run the relevant focused Jest test.
- For shared utility, command registration, or public export changes, run `npm test` and `npm run lint` when feasible.
- For CLI command changes, run `npm run generate-cli-md` when applicable and verify `CLI_COMMANDS.md`.
- For build-affecting changes, run `npm run build`.
- If a command cannot run or fails, report the exact command and the relevant error rather than treating it as passed.

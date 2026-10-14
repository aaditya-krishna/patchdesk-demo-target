# CLAUDE.md — Taskboard (demo target)

This repository is a deliberately small app used as the target for PatchDesk investigations. The behavior specification is the "Behavior" section of `README.md`. When code and README disagree, the README is the intended behavior.

## Commands

- `pnpm test`: run all tests (Vitest)
- `pnpm exec vitest run <file>`: run one test file
- `pnpm typecheck`: TypeScript, strict

## Conventions

- TypeScript strict, ES modules, imports with `.js` extensions.
- Every bug fix comes with a regression test in `tests/` that fails before the fix and passes after.
- Keep fixes minimal. Do not reformat unrelated code, add dependencies, or change `package.json`, the lockfile, or CI configuration.
- Never edit tests to make them pass unless the test itself contradicts the README.

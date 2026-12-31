# Template TypeScript

Shared Copier template for TypeScript and SvelteKit project configs, linter rules, formatter settings, and agent guidelines.

## What This Template Manages

- `.editorconfig`, `.gitattributes`, `.gitignore`, `.npmrc`, `.nvmrc`, and `mise.toml`
- `oxfmt.base.config.ts` and `oxlint.base.config.ts` (extended by project-owned `oxfmt.config.ts` and `oxlint.config.ts`); with `use_svelte`, `oxlint.svelte.config.ts` is composed into the oxlint base
- `tsconfig.base.json` (extended by project-owned `tsconfig.json`) and, with `use_svelte`, `tsconfig.svelte.json`
- `scripts/check-text.ts`, which enforces the prose rules no linter covers
- `AGENTS.md` and the topic guides under `docs/agents/` (`typescript.md`, `testing.md`, `security.md`, `writing.md`, and `svelte.md` with `use_svelte`)

Starter files for `oxfmt.config.ts`, `oxlint.config.ts`, `tsconfig.json`, and `docs/agents/project.md` are generated for new projects and listed under `_skip_if_exists`, so Copier never overwrites project-owned content on copy or update.

Project-owned files such as `package.json`, `vite.config.ts`, `vitest.config.ts`, and `src/` are intentionally left outside the template so each repo keeps full control over dependencies, aliases, and scripts.

## Guideline Philosophy

Anything a linter, formatter, or compiler can check lives in tool configs and is absent from `AGENTS.md` and `docs/agents/`. The agent documents cover only what tools cannot check. When adding a guideline, first try to express it as a lint rule or compiler option.

`AGENTS.md` is a short core file (commands, definition of done, behavior, managed files) that links to topic guides. Project-specific guidance goes in the project-owned `docs/agents/project.md`.

## Expected Package Baseline

Each consuming repo should define these `package.json` entries to match the managed configs:

```json
{
  "engines": {
    "node": ">=26"
  },
  "imports": {
    "#lib/*": "./src/lib/*"
  },
  "scripts": {
    "fmt": "oxfmt",
    "fmt:check": "oxfmt --check",
    "lint": "oxlint",
    "lint:fix": "oxlint --fix",
    "check": "svelte-kit sync && svelte-check --tsconfig ./tsconfig.svelte.json --fail-on-warnings",
    "check:text": "node scripts/check-text.ts",
    "test": "vitest",
    "test:run": "vitest run",
    "verify": "npm run fmt:check && npm run lint && npm run check && npm run check:text && npm run test:run && npm run build"
  }
}
```

Notes on the baseline:

- Plain TypeScript repos (`use_svelte: false`) replace `check` with `tsc --noEmit` and drop `build` from `verify` if there is no build step.
- Swap `npm run` for your package manager in `verify`. `AGENTS.md` itself is package-manager neutral.
- `imports` backs the `#lib/*` alias for Node and Vitest; `tsconfig.json` `paths` only covers the type checker. With `module: nodenext`, imports must include the file extension.
- Required devDependencies: `oxlint`, `oxlint-tsgolint` (type-aware rules), `oxfmt`, `typescript`, and `vitest`; plain TypeScript repos also need `@types/node`, and SvelteKit repos need `svelte-check`.
- `scripts/check-text.ts` relies on Node running TypeScript directly, which holds for the pinned Node version.

## Usage

Tag a release in this repo before adopting it so `copier update` can track versions cleanly:

```sh
git add .
git commit -m "chore: initial template"
git tag v1.0.0
```

Apply the template to a new or existing project. Use the remote source (`gh:`) so the `_src_path` that Copier records in `.copier-answers.yml` works on every machine and in CI; a local path breaks `copier update` elsewhere:

```sh
copier copy gh:Az-21/template-typescript .
```

Pass answers non-interactively when needed:

```sh
copier copy --defaults gh:Az-21/template-typescript .
copier copy --data use_svelte=false gh:Az-21/template-typescript .
```

After updating this template repo and creating a new tag (for example `v1.1.0`), sync a consuming project with:

```sh
copier update
```

Changing `use_svelte` on an existing project does not rewrite `tsconfig.json`, `oxlint.config.ts`, or `oxfmt.config.ts` because they are project-owned. Adjust their `extends` and `include` entries by hand.

## Testing the Template

Render both variants into scratch directories and run the project checks there before tagging a release. Copier includes uncommitted template changes automatically, so this works on a dirty working tree:

```sh
uvx copier copy --defaults . ../scratch-svelte
uvx copier copy --defaults --data use_svelte=false . ../scratch-plain
```

In each scratch project, add the `package.json` baseline, install the devDependencies, and run `oxfmt --check`, `oxlint`, `tsc --noEmit` (plain variant), and `node scripts/check-text.ts`.

## Allowing Per-Project Customization

- Put repo-specific linter rules and overrides in `oxlint.config.ts` (it imports and extends `oxlint.base.config.ts`).
- Put repo-specific formatter overrides in `oxfmt.config.ts` (it imports and spreads `oxfmt.base.config.ts`). The spread is shallow, so overriding a key such as `ignorePatterns` replaces the base value; repeat the base entries when needed.
- Put repo-specific `paths` (such as `#lib` or `#icons`), `types`, and `include` entries (such as `vitest.config.ts`) in `tsconfig.json` (it extends `tsconfig.base.json`).
- Put repo-specific agent guidance in `docs/agents/project.md`.

## Migrations

Copier runs `_migrations` entries from `copier.yml` on `copier update` when a version boundary is crossed. Add one when a release renames or deletes managed files, since Copier does not remove files a template stops producing.

## Suggested README Section

Consuming projects may optionally add this section at the end of their own `README.md`:

````md
## Syncing Configs

Shared linter, formatter, TypeScript, and agent instruction configs come from [template-typescript](https://github.com/Az-21/template-typescript). Put any new best-practice config changes in that template repo rather than duplicating them across projects, then pull them into a clean working tree with Copier.

```sh
copier update
```
````

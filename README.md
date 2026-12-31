# Template TypeScript

Shared Copier template for TypeScript and SvelteKit project configs, linter rules, formatter settings, and agent instructions.

## What This Template Manages

- `.editorconfig`, `.gitattributes`, `.gitignore`, `.npmrc`, `.nvmrc`, and `mise.toml`
- `oxfmt.base.config.ts` and `oxlint.base.config.ts` (extended by project-owned `oxfmt.config.ts` and `oxlint.config.ts`)
- `tsconfig.base.json` (extended by project-owned `tsconfig.json`) and, when `use_svelte` is enabled, `tsconfig.svelte.json`
- `AGENTS.md`

Starter wrappers for `oxfmt.config.ts`, `oxlint.config.ts`, and `tsconfig.json` are generated for new projects and listed under `_skip_if_exists` so Copier never overwrites your project-owned wrappers on copy or update.

Project-owned files such as `package.json`, `vite.config.ts`, `vitest.config.ts`, `wrangler.toml`, and `src/` are intentionally left outside the template so each repo keeps full control over dependencies, aliases, and scripts.

## Expected Package Baseline

Each consuming repo should define these `package.json` entries to match the managed configs:

```json
{
  "engines": {
    "node": ">=26"
  },
  "scripts": {
    "fmt": "oxfmt",
    "fmt:check": "oxfmt --check",
    "lint": "oxlint",
    "lint:fix": "oxlint --fix",
    "check": "svelte-kit sync && svelte-check --tsconfig ./tsconfig.svelte.json --fail-on-warnings",
    "test": "vitest",
    "verify": "npm run fmt:check && npm run lint && npm run check && npm run test -- --run && npm run build"
  }
}
```

For plain TypeScript repos (`use_svelte: false`), replace `check` with your TypeScript check command (for example `tsc --noEmit`) and drop the Svelte-specific scripts as needed.

## Usage

Tag a release in this repo before adopting it so `copier update` can track versions cleanly:

```sh
git add .
git commit -m "chore: initial template"
git tag v1.0.0
```

Apply the template to a new or existing project:

```sh
copier copy C:/Dev/Az-21/template-typescript .
```

Pass answers non-interactively when needed:

```sh
copier copy --defaults C:/Dev/Az-21/template-typescript .
copier copy --data use_svelte=false C:/Dev/Az-21/template-typescript .
```

After updating this template repo and creating a new tag (for example `v1.1.0`), sync a consuming project with:

```sh
copier update
```

## Allowing Per-Project Customization

- Put repo-specific linter rules and overrides in `oxlint.config.ts` (it imports and extends `oxlint.base.config.ts`).
- Put repo-specific formatter overrides in `oxfmt.config.ts` (it imports and spreads `oxfmt.base.config.ts`).
- Put repo-specific `paths` (such as `#lib` or `#icons`), `types`, and `include` entries (such as `vitest.config.ts`) in `tsconfig.json` (it extends `tsconfig.base.json`).
- Keep repo-specific edits in `AGENTS.md` cleanly separated so Copier's 3-way merge preserves them on `copier update`.

## Suggested README Section

Consuming projects may optionally add this section at the end of their own `README.md`:

````md
## Syncing Configs

Shared linter, formatter, TypeScript, and agent instruction configs come from [template-typescript](https://github.com/Az-21/template-typescript). Put any new best-practice config changes in that template repo rather than duplicating them across projects, then pull them into a clean working tree with Copier.

```sh
copier update
```
````

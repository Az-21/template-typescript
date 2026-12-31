# Security Guide

## Untrusted Input

- All external input (requests, URL parameters, storage, files, `fetch` responses, environment variables) MUST be validated with a schema at the boundary before use.
- Code MUST NOT build HTML, SQL, shell commands, or file paths by concatenating untrusted strings. Use parameterized APIs, argument arrays, and path normalization with an allowed-root check.
- Untrusted markup MUST NOT be rendered as HTML. Sanitize it with a vetted library first, and keep the sanitizing step next to the rendering step.

## Secrets and Configuration

- Environment variables MUST be parsed once at startup into a typed config object; the rest of the code MUST read that object and never `process.env` or equivalent directly.
- Secrets MUST NOT be committed, logged, embedded in client bundles, or included in error messages. `.env` files other than `.env.example` and `.env.test` are ignored by git and MUST stay that way.
- Error responses to clients MUST NOT expose stack traces, internal paths, or upstream error bodies.

## Dependencies

- A new dependency MUST come from a maintained source, be pinned through the lockfile, and be reviewed for install scripts before it is added.
- Dependency audits SHOULD run in CI, and known vulnerabilities in direct dependencies SHOULD be fixed or documented in `docs/agents/project.md`.

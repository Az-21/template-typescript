# TypeScript Style Guide

Linting enforces escape hatches (`any`, non-null assertions, unsafe assertions, `@ts-ignore`), import and export hygiene, file length, promise handling, `throw` hygiene, and common clarity rules. This document covers what tools cannot check.

## Modules and File Layout

- Directory names MUST use kebab-case.
- A module with more than one file MUST be a directory. Barrel files (`index.ts` that only re-export) MUST NOT be used, including named re-exports that lint does not catch (lint rejects only `export * from`); import each symbol from the file that defines it.
- Modules in different directories MUST import each other through the `#lib/*` alias. Files in the same directory MUST use relative imports. Static assets MAY be imported by path.
- Unit tests MUST sit next to the file they cover.
- Source files MUST have a single clear responsibility. Split a file when it covers more than one, even if it is short.
- A leaf file with a primary export MUST be named after that export; leaf files without a primary abstraction MAY use a descriptive responsibility name.

## Naming

- Names MUST use `camelCase` for functions and variables, `PascalCase` for types, interfaces, components, and `as const` enum-like objects, and `SCREAMING_SNAKE_CASE` for module-level constants holding fixed domain data or limits (including companion arrays of enum-like values).
- Schemas MUST be named `fooSchema`, with types derived from the schema (never declared separately) so validation and types cannot drift apart.
- Function names MUST state their contract: `toFoo()` converts a representation, `fromFoo()` builds from another representation, `createFoo()` builds from parts, `parseFoo()` validates unknown input and throws, `safeParseFoo()` returns a result without throwing, and `isFoo()`, `hasFoo()`, or `canFoo()` return booleans.
- Generic parameter names MUST be short and descriptive (`T` when obvious). Names MUST NOT use unfamiliar or letter-dropping abbreviations.

## Mutability and Copying

- Parameters a function does not mutate SHOULD be typed as `readonly T[]`, `Readonly<T>`, or `ReadonlyMap<K, V>`, and functions MUST return new values rather than mutating values they do not own (local mutation of freshly created values is fine).
- Copies through spread or `structuredClone` MUST represent a needed copy rather than a defensive habit.

## Pure Functions

- Domain calculations, validation, formatting, and policy decisions SHOULD use pure functions that return computed values, typed results, or decisions for the caller to execute.
- Pure functions MUST depend only on explicit inputs and MUST NOT perform I/O, log, touch the DOM or browser globals, mutate caller-visible state, or read mutable module state.
- Orchestration code SHOULD handle network access, storage, logging, and state commits around pure domain logic while preserving required ordering and cancellation.

## Function Inputs and Outputs

- Return arrays when callers need an owned collection, or generators when a sequence is large, lazy, or unbounded. Reusable utilities that only iterate their input SHOULD accept `Iterable<T>`; application code MAY accept `readonly T[]` when simpler.
- Application APIs SHOULD accept one concrete input type rather than normalizing unions internally, and SHOULD use a string literal union or an options object instead of a positional boolean whose purpose is not obvious at the call site.
- Simple absence whose cause needs no explanation MUST use `undefined`. Expected recoverable failures MUST return a Rust-like `Result<T, E>` discriminated union defined once in the project and reused with `ok(value)` and `err(error)` constructors, or the safe-parse result of the project's schema library, rather than ad hoc result shapes.

  ```ts
  export type Ok<T> = { readonly ok: true; readonly value: T };
  export type Err<E> = { readonly ok: false; readonly error: E };
  export type Result<T, E> = Ok<T> | Err<E>;
  ```

- Add typed fields on an `Error` subclass when callers distinguish error kinds. Reserve `throw` for bugs, violated invariants, and documented catch boundaries, never expected user input or I/O failures. Narrow uncertain values with control flow, type guards, or schema parsing, and throw an `Error` explaining the violated invariant when narrowing fails.

## Domain Values and Strong Types

- Code MUST NOT use unexplained numeric or string literals for domain values. Because `erasableSyntaxOnly` forbids `enum`, represent choices and states with an `as const` object, derive the union type from its values, and list its members in a companion `as const` array referencing the object properties. Do not define a bare literal array and derive the union with `[number]`. Use named constants for defaults and limits. Obvious arithmetic, indexes, and syntax MAY remain literals.

  ```ts
  export const ExampleKind = {
    Alpha: "alpha",
    Beta: "beta",
    Gamma: "gamma",
  } as const;
  export type ExampleKind = (typeof ExampleKind)[keyof typeof ExampleKind];

  export const EXAMPLE_KINDS = [ExampleKind.Alpha, ExampleKind.Beta, ExampleKind.Gamma] as const;
  ```

- Lookup tables keyed by a union MUST be typed as `Record<Union, T>` so adding a variant fails to compile until every table handles it.
- Use `undefined`, `null` (when a wire format requires an explicit empty value), or discriminated unions instead of magic sentinels such as `-1`, `""`, or `NaN`, and prefer platform types (`URL`, `Date`, `Map`) over thin wrappers.
- Model alternatives as discriminated unions rather than objects with optional fields that are only valid in certain combinations.
- Validate external inputs with a schema at the boundary (URL parameters, storage, form input, file imports, `fetch` responses), operate on the typed value internally without revalidating, and serialize at output boundaries.

## Types and Abstractions

- Prefer branded types when a value has validation or semantics that callers must not bypass; plain type aliases MAY name unions and derived types.
- Prefer named object properties over tuples for return values and grouped data, except very local `[key, value]` entries.
- Use interfaces only for multiple implementations, dependency boundaries, or generic contracts, and classes only for stateful resources.
- Use `satisfies` on object literals that must conform to a type while keeping literal inference, and resolve option defaults in one place via a defaults constant or destructuring defaults.

## Async Code and Side Effects

- Comment any `void`-discarded promise with the reason it is safe to ignore, and catch errors only where they can be handled, reported to the user, or rethrown with context.
- Long-running or supersedable async work SHOULD accept an `AbortSignal`.
- Modules MUST NOT run side effects at import time.

## Documentation

- Document exported code with `/** */` JSDoc when its intent, rationale, or edge cases are not obvious from the name and signature; use `//` for implementation comments and TODOs.
- Do not restate TypeScript types in JSDoc; use `@param` and `@returns` only to explain meaning or constraints, and `@throws` when malformed input throws.
- Start a module with a file-level comment when its contract is not obvious from its path.

## Escape Hatches

- Scope any unavoidable `@ts-expect-error` or `oxlint-disable-next-line` to a single line with a reason, and isolate necessary type escape hatches behind a small typed helper with a soundness comment.

## Implementation Clarity

- Prefer `if` or early return over `switch` when handling only selected union members.
- Replace long `.map().filter().reduce()` chains with `for...of` loops when clearer, and assign any chain to a named variable before a `for` loop header.
- Include context explaining the violated contract or relevant values in thrown error messages and test assertions rather than repeating the condition.

# Testing Guide

Vitest is the only test runner. Linting enforces test file naming, `it` over `test`, and `it.each` tables over repeated cases.

## Coverage Expectations

- Pure functions MUST have unit tests. Cover the normal case, each boundary, and each documented failure.
- Bug fixes MUST include a test that fails without the fix.
- Orchestration code (network, storage, logging) SHOULD be tested by injecting fakes at its boundary rather than by mocking modules.
- Coverage thresholds belong in the project-owned `vitest.config.ts`; changes MUST NOT lower them to pass.

## Determinism

- Tests MUST NOT depend on the network, the file system outside temporary directories, or ambient environment variables.
- Tests MUST NOT depend on the real clock or on unseeded randomness. Pass fixed values into the code under test, or use Vitest fake timers (`vi.useFakeTimers` with `vi.setSystemTime`) when the code reads time itself.
- Tests MUST NOT rely on execution order or share mutable state between cases.

## Structure

- Name a test after the behavior it proves, not the function it calls.
- Assert on observable results rather than implementation details such as call counts, unless the call itself is the contract.
- Assertion messages and expected values SHOULD include enough context to diagnose a failure without rerunning the test.

# Style Guide

This document captures the coding conventions for **MiniMarket Escrow**.
Following these conventions keeps the codebase consistent and easy to
review.

## Solidity

### Formatting

- Use `forge fmt` before committing. CI runs `forge fmt --check`.
- 4-space indentation (Foundry default).
- Max line length: 120 characters (soft).

### Naming

- Contracts: `PascalCase` — `MiniMarketEscrow`.
- Structs: `PascalCase` — `EscrowDetails`.
- Enums: `PascalCase` for the type, `PascalCase` for values — `EscrowStatus.Active`.
- Functions: `camelCase` — `createNativeEscrow`.
- Events: `PascalCase` — `EscrowCreated`.
- Constants: `UPPER_SNAKE_CASE` — `MAX_ESCROW_AMOUNT`.
- State variables: `camelCase` — `nextEscrowId`.
- Modifiers: `camelCase` — `onlyArbiter`.

### NatSpec

- Every public and external function MUST have NatSpec:
  ```solidity
  /// @notice Creates a new escrow funded with native CELO.
  /// @dev Emits {EscrowCreated} and {EscrowFunded}.
  /// @param seller The recipient on release.
  /// @param arbiter The address authorized to resolve disputes.
  /// @param amount The amount in wei (must be > 0).
  /// @param dealHash The off-chain deal identifier.
  /// @param label A human-readable label.
  /// @return escrowId The newly assigned escrow ID.
  function createNativeEscrow(...) external payable returns (uint256 escrowId);
  ```
- Every event MUST have NatSpec on its parameters.
- Every storage struct MUST have NatSpec on its fields.

### Errors

- Use custom errors instead of revert strings:
  ```solidity
  error NotActive(uint256 escrowId, EscrowStatus current);
  ```
- Group related errors at the top of the contract.

### Visibility

- Default to `internal` for state variables; expose `public` getters only
  when needed.
- Use `external` for functions only callable from outside the contract.
- Use `public` for functions that may be called internally as well.

### Storage

- Pack related variables into the same slot when possible.
- Use `immutable` for values set once in the constructor.
- Use `constant` for compile-time constants.

## TypeScript

### Formatting

- Use Prettier (configured in `.prettierrc`).
- 2-space indentation.
- Single quotes for strings.
- Trailing commas in multi-line literals.

### Naming

- Types/interfaces: `PascalCase` — `EscrowDetails`.
- Functions/variables: `camelCase` — `createNativeEscrow`.
- Constants: `UPPER_SNAKE_CASE` — `MINI_CHAIN`.
- Files: `kebab-case.ts` — `minimarket-sdk.ts`.

### Types

- Avoid `any`. Use `unknown` and narrow with type guards.
- Prefer `readonly` for fields that should not be mutated.
- Use `as const` for literal tuples.

### JSDoc

- Every exported function MUST have JSDoc:
  ```ts
  /**
   * Creates a new escrow funded with native CELO.
   *
   * @param input - The escrow parameters.
   * @returns The transaction hash.
   */
  export async function createNativeEscrow(input: CreateNativeEscrowInput): Promise<Hash> {
    ...
  }
  ```
- Every exported type MUST have JSDoc.
- Every exported constant MUST have JSDoc.

### Imports

- Group imports: external first, then internal.
- Use named imports; avoid `import *`.
- Use `import type` for type-only imports.

### Error Handling

- Throw `Error` (or a subclass) with a descriptive message.
- Never swallow errors silently.
- Wrap external calls in `try/catch` and re-throw with context.

## Git

### Commit Messages

Follow [Conventional Commits](https://www.conventionalcommits.org/):

```
<type>(<scope>): <description>

[optional body]

[optional footer]
```

Types:
- `feat` — new feature
- `fix` — bug fix
- `docs` — documentation only
- `style` — formatting only
- `refactor` — code change that neither fixes a bug nor adds a feature
- `test` — adding or fixing tests
- `chore` — tooling, dependencies, etc.

Scopes:
- `contract` — Solidity changes
- `sdk` — TypeScript SDK changes
- `frontend` — Next.js / React changes
- `docs` — documentation
- `ci` — CI/CD changes

### Branch Names

- `feat/<short-description>`
- `fix/<short-description>`
- `docs/<short-description>`
- `chore/<short-description>`

## Review Checklist

Before requesting review:

- [ ] `forge fmt --check` passes
- [ ] `forge test -vvv` passes
- [ ] `pnpm tsc --noEmit` passes
- [ ] `pnpm lint` passes
- [ ] New public API has NatSpec / JSDoc
- [ ] New behavior has tests
- [ ] Commit messages follow Conventional Commits

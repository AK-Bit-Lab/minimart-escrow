# Testing Guide

This document explains how to run, extend, and debug the test suite for
**MiniMarket Escrow**.

## Test Stack

- **Framework**: [Foundry](https://book.getfoundry.sh/) (`forge test`)
- **Language**: Solidity (for contract tests) + TypeScript (for SDK tests,
  optional)
- **Coverage**: `forge coverage` (requires `lcov`)

## Running the Suite

```bash
# Run all tests with verbose traces
forge test -vvv

# Run only the contract tests
forge test --match-path "test/MiniMarketEscrow.t.sol"

# Run a single test by name
forge test --match-test "testReleaseByBuyer" -vvv

# Show gas report
forge test --gas-report
```

## Test Layout

```
test/
├── MiniMarketEscrow.t.sol       # Main contract behavior
├── MiniMarketEscrowFuzz.t.sol   # Property-based fuzz tests
└── helpers/
    └── EscrowHarness.sol        # Shared deploy + helper utilities
```

Each test file should:

1. Deploy a fresh instance in `setUp()`.
2. Use named actors (`buyer`, `seller`, `arbiter`, `attacker`) declared via
   `vm.addr(...)` so failures are easy to read.
3. Assert on **events** (`vm.expectEmit`) and **reverts** (`vm.expectRevert`)
   in addition to state.

## Conventions

- **Naming**: `test<Action><Scenario>` for happy paths,
  `test_RevertWhen_<Condition>` for failure paths.
- **Arrange / Act / Assert**: separate sections with blank lines for
  readability.
- **No `console.log` in committed tests** — use `-vvv` traces instead.
- **No real network calls** — everything must run offline against `vm`.

## Adding a New Test

1. Identify the behavior you want to lock in (e.g. "buyer cannot refund after
   release").
2. Add the test to the appropriate file (or create a new one if it covers a
   distinct surface).
3. Use the existing harness helpers where possible.
4. Run `forge test -vvv` and confirm the new test passes.
5. Run `forge test` again to confirm nothing else regressed.

## Fuzz Testing

The fuzz suite (`MiniMarketEscrowFuzz.t.sol`) exercises invariants across
random inputs. When adding a new invariant:

1. State the invariant in a comment (e.g. "sum of balances equals contract
   holdings").
2. Use bounded inputs (`bound(address, 1, 20)`) to avoid wasting cycles on
   invalid addresses.
3. Run with a higher iteration count locally:
   ```bash
   forge test --match-test "testFuzz" -vvv --fuzz-runs 10000
   ```

## Coverage

```bash
forge coverage
```

Aim for **≥ 90% line coverage** on the contract. Coverage below that should
be justified in the PR description.

## Debugging Failures

- `-vvv` prints full traces including every external call.
- `--match-test <name>` narrows the run to a single test.
- `cast run <txHash> --rpc-url <RPC>` replays a mainnet transaction against
  the local state for post-mortem analysis.
- Add `console2.log` temporarily — remember to remove before committing.

## CI

The CI workflow (`.github/workflows/test.yml`) runs:

1. `forge fmt --check`
2. `forge build`
3. `forge test -vvv`
4. `forge coverage`

All four must pass before a PR can be merged.

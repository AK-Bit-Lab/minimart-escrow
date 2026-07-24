# Audit Checklist

This document is a self-audit checklist for the **MiniMarket Escrow**
contract. It is **not** a substitute for an external audit, but it captures
the internal review we run before tagging a release.

## Scope

- `contracts/MiniMarketEscrow.sol`
- `src/lib/minimarket-sdk.ts` (read/write paths only)
- Any deployed instances on Celo mainnet and Sepolia

## Solidity

- [ ] Compiler version pinned (`^0.8.20`)
- [ ] `forge build` clean, no warnings
- [ ] `forge fmt --check` clean
- [ ] All public/external functions have NatSpec
- [ ] All events are indexed where useful
- [ ] No `tx.origin` usage
- [ ] No `delegatecall` to untrusted contracts
- [ ] No `selfdestruct` (intentional — non-upgradeable)
- [ ] Reentrancy: `nonReentrant` on all state-changing external functions
- [ ] Pull over push: refunds and releases use `call{value: ...}` with
      success check
- [ ] SafeERC20 used for all ERC-20 transfers
- [ ] Zero-address checks on all address parameters
- [ ] Amount > 0 checks where applicable
- [ ] Status transitions validated (no skipping states)
- [ ] Access control: `onlyOwner` / `onlyArbiter` modifiers applied
      correctly
- [ ] Pause mechanism (`whenNotPaused`) on user-facing functions
- [ ] No unbounded loops over user-controlled arrays
- [ ] Events emitted on every state change

## SDK

- [ ] All exported functions have JSDoc
- [ ] All exported types have JSDoc
- [ ] No `any` types in public API
- [ ] Errors thrown with descriptive messages
- [ ] No silent catches that swallow RPC errors
- [ ] Address validation via `assertAddress` before contract calls
- [ ] Amount validation via `isValidEscrowAmount` before contract calls

## Frontend

- [ ] Wallet connection requires explicit user action
- [ ] Chain mismatch prompts a switch (does not silently submit)
- [ ] Error toasts use `readError` (no raw RPC strings)
- [ ] No private keys or secrets in client bundle
- [ ] CSP headers configured (if deployed)

## Operational

- [ ] Arbiter address documented and reachable
- [ ] Owner key held in a multisig (recommended)
- [ ] Monitoring configured for all events
- [ ] Incident response runbook exists (see `SECURITY.md`)
- [ ] Upgrade plan documented (deploy new instance, update env)

## Test Coverage

- [ ] `forge coverage` ≥ 90% line coverage
- [ ] Happy path for every public function
- [ ] Revert path for every public function
- [ ] Fuzz tests for amount and address inputs
- [ ] Invariant tests for the state machine
- [ ] Integration test against a forked Celo mainnet (optional but
      recommended)

## Sign-Off

| Reviewer | Date | Notes |
| -------- | ---- | ----- |
|          |      |       |
|          |      |       |

When all boxes are checked and at least one external maintainer has signed
off, the release can be tagged.

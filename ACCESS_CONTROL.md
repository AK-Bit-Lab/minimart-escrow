# Access Control

This document describes who can call which functions on the
**MiniMarketEscrow** contract.

## Roles

| Role     | Set By                  | Can Be Changed By       |
| -------- | ----------------------- | ----------------------- |
| `owner`  | Constructor (deployer)  | Transferred via `Ownable` |
| `arbiter`| Constructor argument    | `owner` via `setArbiter` |

The `owner` is the EOA or multisig that deployed the contract. The
`arbiter` is the address authorized to resolve disputes.

## Function Matrix

| Function                  | Caller         | State Required |
| ------------------------- | -------------- | -------------- |
| `createNativeEscrow`      | anyone         | not Paused     |
| `createTokenEscrow`       | anyone         | not Paused     |
| `releaseEscrow`           | buyer, arbiter | Active         |
| `refundEscrow`            | buyer          | Active         |
| `openEscrowDispute`       | buyer, seller  | Active         |
| `resolveEscrowDispute`    | arbiter        | Disputed       |
| `setArbiter`              | owner          | any            |
| `pause`                   | owner          | not Paused     |
| `unpause`                 | owner          | Paused         |
| `withdrawFees` (if any)   | owner          | any            |

> The exact set of functions depends on the deployed contract version.
> Always cross-check with the source.

## Modifiers

The contract uses standard OpenZeppelin modifiers:

- `onlyOwner` — restricts to the contract owner.
- `onlyArbiter` — restricts to the configured arbiter.
- `whenNotPaused` — blocks user-facing actions while paused.
- `nonReentrant` — prevents reentrancy on state-changing functions.

## Pause Behavior

When the contract is paused:

- ✅ `setArbiter`, `unpause`, and other owner functions still work.
- ❌ `createNativeEscrow`, `createTokenEscrow`, `releaseEscrow`,
  `refundEscrow`, `openEscrowDispute`, `resolveEscrowDispute` all revert.

Pause is intended for emergencies (e.g. discovered vulnerability). It is
**not** a routine operation.

## Best Practices for Operators

- **Owner key**: hold in a multisig (e.g. Safe). Never in a single EOA.
- **Arbiter key**: can be a hot wallet for fast dispute resolution, but
  consider a multisig with a short timelock for high-value escrows.
- **Monitoring**: alert on every `ArbiterUpdated`, `Paused`, and
  `Unpaused` event.
- **Rotation**: rotate the arbiter periodically and after any operator
  change.

## Threat Model

| Threat                          | Mitigation                          |
| ------------------------------- | ----------------------------------- |
| Owner key compromise            | Multisig + timelock                 |
| Arbiter key compromise          | Multisig + monitoring               |
| Reentrancy                      | `nonReentrant` on all state changes |
| Token reentrancy (hooks)        | SafeERC20 + checks-effects-interactions |
| Front-running                   | Acceptable — escrows are public     |
| Griefing (spam escrows)         | Optional: minimum amount / deposit  |

## Auditing Access Control

When reviewing a PR that touches access control:

1. Confirm the modifier is applied to **every** state-changing function.
2. Confirm the modifier is the **strictest** required (e.g. `onlyArbiter`
   instead of `onlyOwner` when only the arbiter should call).
3. Confirm events are emitted on role changes.
4. Confirm there is no path that bypasses the modifier (e.g. internal
   function called from a public function without the modifier).

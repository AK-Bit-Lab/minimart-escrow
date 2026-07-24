# Threat Model

This document describes the threats considered when designing the
**MiniMarketEscrow** contract and the mitigations applied.

## Assets

1. **Funds in escrow** — native CELO and supported ERC-20 stablecoins.
2. **Arbiter authority** — the ability to resolve disputes.
3. **Owner authority** — the ability to update the arbiter and pause the
   contract.
4. **User trust** — confidence that escrows behave as documented.

## Adversaries

| Adversary             | Goal                                       | Capability                          |
| --------------------- | ------------------------------------------ | ----------------------------------- |
| Malicious seller      | Steal buyer's funds                        | Can create and fund escrows         |
| Malicious buyer       | Receive goods without paying               | Can fund and refund escrows         |
| Compromised arbiter   | Resolve disputes unfairly                  | Has dispute resolution authority    |
| Compromised owner     | Update arbiter to a malicious address      | Has owner authority                 |
| Network attacker      | Front-run, censor, or reorder transactions | Can observe and submit transactions |
| Reentrancy attacker   | Drain contract via callback                | Can deploy malicious contracts      |
| Phisher               | Trick user into signing malicious tx       | Social engineering                 |

## Threats & Mitigations

### T1: Reentrancy

**Threat**: A malicious contract re-enters the escrow before state is
updated, draining funds.

**Mitigation**:
- `nonReentrant` modifier on all state-changing external functions.
- Checks-effects-interactions pattern throughout.
- `SafeERC20` for all token transfers.

### T2: Token Reentrancy (ERC-777 / Hooks)

**Threat**: A malicious token re-enters via transfer hooks.

**Mitigation**:
- `SafeERC20.safeTransfer` / `safeTransferFrom` (which handles non-standard
  return values).
- Status checks before and after transfers.

### T3: Integer Overflow

**Threat**: Arithmetic overflow leading to incorrect balances.

**Mitigation**:
- Solidity `^0.8.20` — built-in overflow checks.
- `unchecked` only used where overflow is impossible (loop counters,
  monotonic increments).

### T4: Front-Running

**Threat**: An attacker observes a pending transaction and submits a
competing one with higher gas.

**Mitigation**:
- Acceptable for create/release/refund — these are public actions.
- For arbiter resolution, the arbiter is trusted; front-running is not a
  concern.

### T5: Griefing / Spam

**Threat**: An attacker creates many tiny escrows to bloat state.

**Mitigation**:
- Optional: minimum amount enforced at the contract level (configurable).
- Optional: per-address rate limit (not in current version).

### T6: Owner Key Compromise

**Threat**: Attacker takes over the owner key and updates the arbiter.

**Mitigation**:
- Recommend a multisig for the owner.
- Recommend a timelock for sensitive operations (future work).
- Monitor `ArbiterUpdated` events.

### T7: Arbiter Key Compromise

**Threat**: Attacker takes over the arbiter key and resolves disputes
unfairly.

**Mitigation**:
- Recommend a multisig for the arbiter.
- Monitor `EscrowResolved` events.
- Users can choose their own arbiter per escrow (future work).

### T8: Phishing

**Threat**: User is tricked into signing a malicious transaction.

**Mitigation**:
- Frontend shows clear human-readable transaction summaries.
- Frontend warns on unexpected function calls or parameters.
- Documentation in [`SECURITY.md`](./SECURITY.md) and
  [`TROUBLESHOOTING.md`](./TROUBLESHOOTING.md).

### T9: Oracle / Price Manipulation

**Threat**: Not applicable — the contract does not depend on price
oracles.

### T10: Cross-Chain Replay

**Threat**: A signed transaction is replayed on a different chain.

**Mitigation**:
- `chainid` is included in viem's signing payload (EIP-155).
- The contract is deployed per-chain; addresses differ.

## Out of Scope

- Loss of funds due to user error (sending to wrong address).
- Loss of funds due to compromised user wallet.
- Regulatory / legal action against the project.
- Bugs in third-party dependencies (OpenZeppelin, viem, etc.).

## Reporting New Threats

If you discover a threat not covered here, please follow the disclosure
process in [`SECURITY.md`](./SECURITY.md).

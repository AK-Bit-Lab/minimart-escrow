# Comparison with Alternatives

This document compares **MiniMarket Escrow** with other escrow approaches
so you can pick the right tool for your use case.

## At a Glance

| Feature                       | MiniMarket Escrow | OTC desks | Centralized escrow | Generic multisig |
| ----------------------------- | ----------------- | --------- | ------------------ | ---------------- |
| Non-custodial                 | ✅                | ❌        | ❌                 | ✅               |
| On-chain, auditable           | ✅                | ❌        | ❌                 | ✅               |
| Native CELO support           | ✅                | varies    | varies             | ✅               |
| Stablecoin support            | ✅ (USDm, USDC, USDT) | varies | varies             | ✅               |
| Built-in dispute resolution   | ✅                | ✅        | ✅                 | ❌               |
| Permissionless                | ✅                | ❌        | ❌                 | ✅               |
| No protocol fee               | ✅                | ❌        | varies             | ✅               |
| Mobile-wallet friendly        | ✅ (MiniPay)      | varies    | varies             | varies           |
| Upgradeable                   | ❌ (by design)    | n/a       | n/a                | n/a              |

## MiniMarket Escrow

**Best for**: Peer-to-peer trades on Celo where both parties want a
trust-minimized, on-chain escrow with a clear dispute path.

**Strengths**:
- Small, auditable contract.
- Typed SDK for easy integration.
- Mobile-first (MiniPay auto-detect).
- No protocol fee.

**Trade-offs**:
- No upgradeability — bugs require a new deployment.
- Single-chain (Celo) by default.
- No fiat on/off-ramp.

## OTC Desks

**Best for**: Large, infrequent trades where parties want a human
intermediary.

**Strengths**:
- Human dispute resolution.
- Often support fiat pairs.
- Can handle very large volumes.

**Trade-offs**:
- Custodial — you trust the desk with your funds.
- KYC required.
- Fees can be significant.

## Centralized Escrow Services

**Best for**: Users who do not want to manage wallets.

**Strengths**:
- Familiar UX.
- Customer support.

**Trade-offs**:
- Custodial.
- Subject to jurisdictional risk.
- Typically charge a percentage fee.

## Generic Multisig (e.g. Safe)

**Best for**: Groups that already operate a multisig and want a simple
"two of three must approve" flow.

**Strengths**:
- Maximum flexibility.
- Well-audited infrastructure.

**Trade-offs**:
- No dispute resolution logic — every release is a manual multisig
  transaction.
- No deal-level state — escrows are not first-class objects.
- Higher gas cost per release.

## When to Choose MiniMarket Escrow

Choose MiniMarket Escrow if **all** of the following are true:

- ✅ Both parties are on Celo (or willing to bridge).
- ✅ You want a non-custodial, on-chain record of the deal.
- ✅ You want a clear, code-enforced dispute path.
- ✅ You are comfortable with a mobile or browser wallet.

If any of those are not true, one of the alternatives may be a better fit.

## Feature Parity Matrix

| Capability                  | MiniMarket | OTC | Centralized | Multisig |
| --------------------------- | ---------- | --- | ----------- | -------- |
| Programmatic release        | ✅         | ❌  | ❌          | ❌       |
| Programmatic refund         | ✅         | ❌  | ❌          | ❌       |
| On-chain dispute state      | ✅         | ❌  | ❌          | ❌       |
| Arbiter-set per escrow      | ✅         | ❌  | ❌          | ❌       |
| Event log for indexers      | ✅         | ❌  | ❌          | ✅       |
| Mobile-wallet native        | ✅         | ❌  | varies      | varies   |
| Open source                 | ✅         | ❌  | ❌          | ✅       |

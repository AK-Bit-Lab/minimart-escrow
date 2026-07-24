# Use Cases

This document describes concrete scenarios where **MiniMarket Escrow**
shines, and a few where it does not.

## Ideal Use Cases

### 1. Peer-to-Peer Marketplace

A buyer wants to purchase a used phone from a seller they found online.
Neither party trusts the other with funds-first or goods-first delivery.

**Flow**:
1. Buyer creates an escrow for the agreed amount in USDm.
2. Seller ships the phone.
3. Buyer receives the phone, confirms it works, and releases the escrow.
4. Seller receives the funds.

**Why MiniMarket Escrow**: Non-custodial, low fee, mobile-friendly.

### 2. Freelance Milestone Payment

A client hires a freelancer for a 4-week project. They want to release
payment per milestone without trusting the freelancer to deliver after
full upfront payment.

**Flow**:
1. Client creates an escrow for milestone 1.
2. Freelancer delivers milestone 1.
3. Client releases the escrow.
4. Repeat for milestones 2, 3, 4.

**Why MiniMarket Escrow**: Each milestone is a separate escrow with its
own arbiter if needed.

### 3. Cross-Border Remittance with Delivery

A sender in country A wants to send value to a recipient in country B,
conditional on the recipient confirming receipt of an associated
package.

**Flow**:
1. Sender creates an escrow in USDm.
2. Recipient confirms receipt of the package.
3. Sender releases the escrow.

**Why MiniMarket Escrow**: Stablecoin settlement avoids FX volatility.

### 4. DAO Treasury Disbursement

A DAO wants to pay a contributor without giving them direct treasury
access. The DAO acts as the buyer; the contributor is the seller; a
trusted multisig is the arbiter.

**Flow**:
1. DAO creates an escrow for the agreed amount.
2. Contributor delivers the work.
3. DAO releases the escrow (or the multisig resolves a dispute).

**Why MiniMarket Escrow**: Clear on-chain record for the DAO's
accounting.

### 5. Token Swap with Escrow

Two parties agree to swap tokens at a future date. They lock their
respective tokens in escrows and release simultaneously.

**Flow**:
1. Party A creates an escrow for token X.
2. Party B creates an escrow for token Y.
3. Both parties confirm and release.

**Why MiniMarket Escrow**: Atomic-ish settlement without a centralized
exchange.

## Less Ideal Use Cases

### High-Frequency Trading

The contract is not optimized for sub-second settlement. Use a centralized
exchange or an on-chain order book instead.

### Privacy-Preserving Transfers

All escrow parameters are public on-chain. For private transfers, use a
privacy-focused protocol.

### Cross-Chain Atomic Swaps

The contract is single-chain. For cross-chain swaps, use a protocol
designed for that (e.g. a hash-time-locked contract bridge).

### Subscription / Recurring Payments

Each payment requires a new escrow. For subscriptions, use a streaming
money protocol.

## Anti-Patterns

### ❌ Using the Escrow as a Savings Account

The contract is not designed for long-term storage. Funds are meant to
move quickly between parties.

### ❌ Using a Single Arbiter for All Deals

A single point of failure. Consider a multisig arbiter or a
reputation-based system.

### ❌ Storing Sensitive Data On-Chain

The `label` field is public. Do not put PII or secrets in it.

## Inspiration

These use cases are inspired by real-world escrow needs in emerging
markets, where trust-minimized peer-to-peer transactions unlock economic
activity that centralized infrastructure cannot serve.

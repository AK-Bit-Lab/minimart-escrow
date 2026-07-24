# Architecture

This document describes the high-level architecture of **MiniMarket Escrow**,
the on-chain components, and how the off-chain pieces fit together.

## Goals

- Provide a **trust-minimized escrow** for peer-to-peer trades on Celo.
- Keep the on-chain surface **small, auditable, and upgradeable in spirit**
  (via deployment, not proxy).
- Offer a **typed SDK** so any frontend can integrate without re-implementing
  viem boilerplate.
- Ship a **reference frontend** that demonstrates the full lifecycle: create,
  fund, release, refund, dispute, resolve.

## Components

```
┌────────────────────────┐    ┌────────────────────────┐    ┌────────────────────────┐
│  Reference Frontend    │    │  minimarket-sdk (TS)   │    │  MiniMarketEscrow.sol  │
│  (Next.js + React)     │───▶│  (viem wrappers)       │───▶│  (Solidity contract)   │
└────────────────────────┘    └────────────────────────┘    └────────────────────────┘
            │                            │                              │
            ▼                            ▼                              ▼
   MiniPay / Valora /            JSON-RPC over HTTPS            Celo L1 (or Sepolia)
   MetaMask wallet                                            EVM-compatible chain
```

### 1. Smart Contract — `contracts/MiniMarketEscrow.sol`

- **Language**: Solidity `^0.8.20`
- **Framework**: Foundry (Forge) for build/test/deploy
- **Libraries**: OpenZeppelin (`Ownable`, `ReentrancyGuard`, `SafeERC20`)
- **Responsibilities**:
  - Hold native CELO and ERC-20 stablecoins in escrow.
  - Enforce the state machine: `Active → Released | Refunded | Disputed → Resolved`.
  - Emit events for every state transition so off-chain indexers can track
    activity.
  - Restrict sensitive operations (parameter changes, withdrawals) to the
    configured arbiter / owner.

#### State Machine

```
                ┌──────────────┐
                │   (none)     │
                └──────┬───────┘
                       │ createNativeEscrow / createTokenEscrow
                       ▼
                ┌──────────────┐
        ┌──────▶│    Active    │◀──────┐
        │       └──────┬───────┘       │
        │              │               │
release │              │ openDispute    │ (no further action)
        │              ▼               │
        │       ┌──────────────┐       │
        │       │   Disputed   │       │
        │       └──────┬───────┘       │
        │              │ resolveDispute│
        │              ▼               │
        │       ┌──────────────┐       │
        └───────┤   Resolved   ├───────┘
                └──────────────┘
                       │
                       │ refundEscrow (only Active)
                       ▼
                ┌──────────────┐
                │   Refunded   │
                └──────────────┘
```

### 2. SDK — `src/lib/minimarket-sdk.ts`

- **Language**: TypeScript
- **Dependencies**: `viem` (only)
- **Responsibilities**:
  - Wrap contract reads/writes in typed functions.
  - Provide pure helpers (address validation, amount parsing, deal hashing).
  - Centralize ABI, chain config, and stablecoin metadata so consumers do not
    duplicate them.
  - Be tree-shakable: every export is a named function or constant.

#### Module Layout

| Section            | Purpose                                              |
| ------------------ | ---------------------------------------------------- |
| Types & constants  | `EscrowStatus`, `EscrowTokenSymbol`, chain metadata  |
| Pure helpers       | `assertAddress`, `shortenAddress`, `normalizeAmount` |
| Hashing            | `createDealHash` (versioned, off-chain identifier)   |
| Write actions      | `createNativeEscrow`, `releaseEscrow`, `refundEscrow`|
| Read actions       | `readEscrow`, `readMarketSnapshot`                   |

### 3. Reference Frontend — `src/app/page.tsx`

- **Framework**: Next.js 16 (App Router) + React 19
- **Wallet**: MiniPay auto-detect, with manual connect fallback for
  MetaMask / Valora / generic injected providers.
- **Responsibilities**:
  - Render the create-escrow form and the active-escrow dashboard.
  - Surface balances, market snapshot, and per-escrow details.
  - Translate RPC errors into user-friendly toasts via `readError`.

## Data Flow — Creating an Escrow

1. User fills the form (seller, arbiter, asset, amount, label).
2. Frontend validates inputs using SDK helpers (`assertAddress`,
   `isValidEscrowAmount`).
3. Frontend computes `dealHash` via `createDealHash` so the same identifier
   can be referenced off-chain.
4. For ERC-20 assets, frontend calls `approveEscrowToken` first.
5. Frontend calls `createNativeEscrow` or `createTokenEscrow`.
6. Contract emits `EscrowCreated(...)`; frontend refreshes the snapshot.

## Data Flow — Releasing an Escrow

1. Buyer (or arbiter, depending on policy) clicks **Release**.
2. Frontend calls `releaseEscrow({ escrowId })`.
3. Contract transfers funds to the seller and emits `EscrowReleased`.
4. Frontend refreshes the snapshot and shows a success toast.

## Security Boundaries

- The **owner** can update the arbiter and pause/unpause the contract.
- The **arbiter** can resolve disputes (release to seller or refund to buyer).
- The **buyer** can refund their own escrow while it is `Active`.
- The **seller** cannot move funds unilaterally — they must wait for release
  or dispute resolution.

## Non-Goals

- Multi-sig custody (out of scope; use a separate safe).
- Cross-chain bridging (single-chain deployment only).
- Fiat on/off-ramps (handled by MiniPay / partner providers).
- Upgradability via proxy (intentional — simpler audit surface).

## Future Work

- Optional meta-transaction support (gasless for buyers).
- Indexer / subgraph for historical queries.
- SDK package published to npm.
- Additional dispute evidence attachment (IPFS hash).

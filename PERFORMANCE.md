# Performance Notes

This document captures performance considerations for the **MiniMarket
Escrow** contract and SDK.

## On-Chain

### Gas Costs (approximate, Celo)

| Operation                       | Gas (approx.) |
| ------------------------------- | ------------- |
| `createNativeEscrow`            | ~120k         |
| `createTokenEscrow`             | ~180k         |
| `releaseEscrow` (native)        | ~50k          |
| `releaseEscrow` (ERC-20)        | ~80k          |
| `refundEscrow` (native)         | ~30k          |
| `refundEscrow` (ERC-20)         | ~60k          |
| `openEscrowDispute`             | ~45k          |
| `resolveEscrowDispute` (native) | ~55k          |
| `resolveEscrowDispute` (ERC-20) | ~85k          |

Numbers vary with optimizer settings and Solidity version. Run
`forge test --gas-report` for current measurements.

### Optimizations Applied

- `immutable` for variables set once in the constructor (saves an SLOAD per
  read).
- `unchecked` blocks for arithmetic that cannot overflow (e.g. loop
  counters, incrementing the next escrow ID).
- Events are emitted with only the fields needed for off-chain indexing.
- No on-chain string storage — labels are hashed off-chain via
  `createDealHash`.

### Optimizations Considered but Rejected

- **Packed storage** — would complicate upgrades and is not worth the
  readability cost at this scale.
- **Batch operations** — escrows are independent; batching would add
  complexity without clear UX benefit.
- **Proxy / upgradeability** — explicitly rejected to keep the audit
  surface small (see [`ARCHITECTURE.md`](./ARCHITECTURE.md)).

## Off-Chain (SDK)

### Bundle Size

The SDK is tree-shakable. Importing only what you need keeps the bundle
small:

```ts
// ✅ Small — only pulls in the helpers you use
import { createNativeEscrow, releaseEscrow } from "@/lib/minimarket-sdk";

// ❌ Avoid — pulls in everything
import * as sdk from "@/lib/minimarket-sdk";
```

### RPC Calls

- **Reads** are batched where possible (e.g. `readMarketSnapshot` issues
  reads in parallel via `Promise.all`).
- **Writes** are sequential by necessity (each depends on the previous
  tx being mined).
- For high-throughput consumers, consider running your own RPC node or
  using a provider with higher rate limits.

### Caching

The SDK does not cache by default — caching is the consumer's
responsibility. If you need it:

- Cache `readMarketSnapshot` results for a few seconds.
- Cache `readEscrow` results per escrow ID.
- Never cache write results — always re-read after a tx is mined.

## Frontend

### Initial Load

- The reference frontend uses Next.js App Router with server components
  where possible.
- The wallet detection runs in a `useEffect` to avoid blocking the initial
  render.
- The first paint does not require a connected wallet.

### Re-renders

- Heavy components are memoized with `React.memo` and `useMemo`.
- Callbacks are wrapped in `useCallback` to keep referential stability.
- The market snapshot is fetched on demand, not on every render.

### Bundle

- `viem` is the only blockchain dependency — it is tree-shakable.
- No global state library (Redux, Zustand) — local state is sufficient.
- Icons are imported individually from `lucide-react` to avoid pulling in
  the full icon set.

## Profiling

To profile the contract:

```bash
forge test --gas-report
```

To profile the frontend:

1. Open Chrome DevTools → Performance tab.
2. Record a typical user flow (connect wallet, create escrow, release).
3. Look for long tasks (> 50ms) and optimize.

## Future Work

- [ ] Add a Foundry gas snapshot to CI to catch regressions.
- [ ] Add a Lighthouse budget for the frontend.
- [ ] Investigate meta-transactions for gasless buyer flows.

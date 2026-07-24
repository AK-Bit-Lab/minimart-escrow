# SDK API Reference

This document is the canonical reference for the **minimarket-sdk** public
API. For higher-level concepts, see [`ARCHITECTURE.md`](./ARCHITECTURE.md).

## Types

### `EscrowStatus`

```ts
export type EscrowStatus = 0 | 1 | 2 | 3 | 4;
```

| Value | Name      | Meaning                                |
| ----- | --------- | -------------------------------------- |
| `0`   | `Active`  | Funded, awaiting release or refund     |
| `1`   | `Released`| Funds transferred to the seller        |
| `2`   | `Refunded`| Funds returned to the buyer            |
| `3`   | `Disputed`| Dispute opened, awaiting arbiter       |
| `4`   | `Resolved`| Arbiter resolved the dispute           |

### `EscrowTokenSymbol`

```ts
export type EscrowTokenSymbol = "CELO" | "USDm" | "USDC" | "USDT";
```

The set of assets the SDK knows how to handle out of the box.

## Constants

### `MINI_CHAIN`

The default Celo chain configuration (mainnet). Override per-call by
passing a different `chain` to the SDK functions.

### `MINI_STABLECOINS`

A map from `EscrowTokenSymbol` to the on-chain ERC-20 address (and
decimals) for each supported stablecoin.

### `MINI_MARKET_ESCROW_ABI`

The full ABI of the `MiniMarketEscrow` contract. Use this when you need to
call a function that is not yet wrapped by the SDK.

### `MINI_DEFAULT_ARBITER`

The default arbiter address used by the reference frontend. Production
deployments should override this.

### `MINI_DEAL_HASH_VERSION`

The version byte prepended to every `createDealHash` output. Bump this
when the hashing scheme changes so old hashes can be detected.

## Helpers

### `assertAddress(value, label?)`

Throws if `value` is not a valid 0x-prefixed 20-byte address. Returns the
address as a viem `Address`.

### `shortenAddress(address, head?, tail?)`

Returns a UI-friendly shortened form, e.g. `0x1234…abcd`.

### `isZeroAddress(value)`

Returns `true` if the value is the zero address (`0x000…000`).

### `normalizeAmount(value)`

Strips whitespace and commas from a user-entered amount string.

### `isValidEscrowAmount(value)`

Returns `true` if the value is a positive decimal number with at most the
expected number of decimals.

### `decimalsForSymbol(symbol)`

Returns the number of decimals for a given asset symbol (18 for CELO, 6
for stablecoins).

### `formatEscrowAmount(value, symbol)`

Formats a `bigint` amount as a human-readable string with the correct
number of decimals.

### `symbolForTokenAddress(address)`

Reverse-lookup: returns the `EscrowTokenSymbol` for a given token address,
or `null` if unknown.

### `createDealHash(input)`

Computes a versioned, deterministic hash from the deal parameters. Useful
for referencing deals off-chain.

### `statusLabel(status)`

Returns a human-readable label for an `EscrowStatus` value.

## Write Actions

All write actions return a `Promise<Hash>` (the transaction hash) and
require a viem `WalletClient`.

### `approveEscrowToken(input)`

Approves the contract to spend the caller's ERC-20 tokens. Required before
`createTokenEscrow` for non-CELO assets.

### `createNativeEscrow(input)`

Creates an escrow funded with native CELO.

### `createTokenEscrow(input)`

Creates an escrow funded with an ERC-20 token. Caller must have approved
the contract first.

### `releaseEscrow(input)`

Releases the escrow to the seller. Callable by the buyer or the arbiter.

### `refundEscrow(input)`

Refunds the escrow to the buyer. Callable only by the buyer while the
escrow is `Active`.

### `openEscrowDispute(input)`

Opens a dispute on the escrow. Callable by the buyer or the seller.

### `resolveEscrowDispute(input)`

Resolves a dispute. Callable only by the arbiter. The `refundToBuyer`
flag determines whether funds go to the buyer or the seller.

## Read Actions

### `readEscrow(input)`

Returns the full on-chain state of a single escrow.

### `readMarketSnapshot(input)`

Returns aggregate market stats (total escrows, total volume, etc.) in a
single batched call.

## Error Handling

All write actions throw on failure. Wrap calls in `try/catch` and use the
`readError` helper (in the frontend) to surface a user-friendly message.

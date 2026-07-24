# Frequently Asked Questions

## General

### What is MiniMarket Escrow?

A non-custodial escrow smart contract for peer-to-peer trades on Celo. A
buyer locks funds (native CELO or supported stablecoins) into the contract;
the seller delivers the goods or service; the buyer releases the funds, or
the arbiter resolves a dispute.

### Who can use it?

Anyone with a Celo-compatible wallet (MiniPay, Valora, MetaMask, etc.). The
contract is permissionless — there is no KYC or signup.

### Is it audited?

Not yet. The contract is intentionally small and uses well-trodden
OpenZeppelin building blocks, but a formal audit is on the roadmap. See
[`SECURITY.md`](./SECURITY.md) for how to report issues in the meantime.

## Fees & Gas

### What does it cost to use?

The contract charges **no protocol fee**. You only pay the standard Celo gas
fee for the transactions you submit.

### Why does my approval transaction fail?

The most common cause is insufficient ERC-20 balance, or the token not being
in the supported list. See [`MINI_STABLECOINS`](./src/lib/minimarket-sdk.ts)
for the canonical list.

## Disputes

### Who is the arbiter?

The arbiter is an address configured by the contract owner. It can resolve
disputes by either releasing funds to the seller or refunding the buyer.

### Can the arbiter steal my funds?

The arbiter can only move funds **after** a dispute has been opened. While an
escrow is `Active`, only the buyer can refund it. The arbiter cannot
unilaterally release to themselves — only to the seller or back to the buyer.

### How long does a dispute take?

There is no on-chain timeout in the current version. Disputes are resolved
manually by the arbiter. A future version may add a timeout that auto-refunds
the buyer if the arbiter is unresponsive.

## Integration

### How do I integrate the SDK?

```ts
import {
  createNativeEscrow,
  releaseEscrow,
  readEscrow,
} from "@/lib/minimarket-sdk";
```

See [`README.md`](./README.md) and [`ARCHITECTURE.md`](./ARCHITECTURE.md) for
the full picture.

### Can I deploy my own instance?

Yes — the contract is non-upgradeable but you can deploy as many instances as
you like. See [`DEPLOYMENT.md`](./DEPLOYMENT.md).

### Does it work on chains other than Celo?

The contract is plain Solidity and should work on any EVM-compatible chain.
The SDK's default chain config targets Celo mainnet and Sepolia, but you can
override `MINI_CHAIN` to point at any other chain.

## Troubleshooting

### My transaction is stuck

Use your wallet's "speed up" or "cancel" feature. If that fails, contact
support via [`SUPPORT.md`](./SUPPORT.md).

### The frontend shows the wrong chain

Switch your wallet to Celo mainnet (chain ID `42220`) or Celo Sepolia
(`11142220`). The frontend will prompt you to switch automatically.

### I sent funds to the wrong address

On-chain transactions are irreversible. Double-check addresses before
confirming. The contract will only release to the seller address recorded at
creation time.

## Contributing

See [`CONTRIBUTING.md`](./CONTRIBUTING.md) and
[`CODE_OF_CONDUCT.md`](./CODE_OF_CONDUCT.md).

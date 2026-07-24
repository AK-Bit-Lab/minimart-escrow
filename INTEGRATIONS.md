# Integrations

This document lists known integrations and how to wire them up.

## Wallets

### MiniPay

MiniPay is auto-detected by the reference frontend. When the page loads
inside the MiniPay in-app browser, the wallet provider is exposed as
`window.ethereum` (or `window.minipay`) and the frontend connects
automatically.

No additional configuration is required.

### Valora

Valora injects an EIP-1193 provider at `window.ethereum`. The frontend
detects it the same way as MetaMask.

### MetaMask

MetaMask works out of the box. Users may need to add the Celo network
manually if they have not used Celo before:

- **Celo Mainnet**
  - RPC: `https://forno.celo.org`
  - Chain ID: `42220`
  - Symbol: `CELO`
  - Explorer: `https://celoscan.io`
- **Celo Sepolia**
  - RPC: `https://rpc.alfajores.celo-testnet.org`
  - Chain ID: `11142220`
  - Symbol: `CELO`
  - Explorer: `https://alfajores.celoscan.io`

The frontend will prompt the user to switch networks if they are on the
wrong one.

## Block Explorers

###celoscan / Celoscope

Contracts are verified via Foundry's `forge verify-contract` (see
[`DEPLOYMENT.md`](./DEPLOYMENT.md)). Once verified, the "Contract" tab on
the explorer shows the full source.

## RPC Providers

The SDK uses viem's default fetch-based transport. Any HTTPS RPC endpoint
that implements the standard JSON-RPC methods will work. Examples:

- [Celo official RPC](https://docs.celo.org)
- [Celoscope](https://celoscan.io)
- [Infura](https://infura.io) (Celo supported)
- [Alchemy](https://alchemy.com) (Celo supported)

For production, prefer a paid provider with rate limits and SLAs.

## Indexers

A subgraph / indexer is on the roadmap (see [`ROADMAP.md`](./ROADMAP.md)).
In the meantime, off-chain consumers can subscribe to events directly:

```ts
import { createPublicClient, http } from "viem";
import { celo } from "viem/chains";
import { MINI_MARKET_ESCROW_ABI } from "@/lib/minimarket-sdk";

const client = createPublicClient({ chain: celo, transport: http() });

const unwatch = client.watchContractEvent({
  address: ESCROW_ADDRESS,
  abi: MINI_MARKET_ESCROW_ABI,
  eventName: "EscrowCreated",
  onLogs: (logs) => console.log(logs),
});
```

## Frontend Frameworks

The SDK is framework-agnostic. It works in:

- Next.js (App Router or Pages Router)
- Vite + React
- SvelteKit
- Plain Node.js scripts

The only requirement is a bundler that understands TypeScript and ESM.

## CI / CD

- **GitHub Actions** — see `.github/workflows/`
- **Vercel** — the reference frontend can be deployed with one click
- **Netlify** — also supported via the Next.js plugin

## Analytics

No analytics are bundled by default. If you want to add analytics:

1. Use a privacy-friendly provider (Plausible, Fathom, etc.).
2. Never log wallet addresses or transaction hashes to third-party
   analytics without explicit consent.
3. Document the choice in your fork's `README.md`.

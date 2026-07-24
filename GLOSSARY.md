# Glossary

A short reference for terms used throughout the project.

## On-Chain

- **Arbiter** — The address authorized to resolve disputes. Configured by
  the contract owner at deployment and updatable via `setArbiter`.
- **Buyer** — The party that funds the escrow. Can refund while the escrow
  is `Active`.
- **Seller** — The party that receives funds when the escrow is released.
- **Deal Hash** — A versioned, deterministic identifier for an off-chain
  deal. Computed via `createDealHash` from the buyer, seller, arbiter,
  amount, and label.
- **Escrow ID** — The on-chain numeric identifier (`uint256`) assigned to
  each escrow at creation time.
- **Stablecoin** — An ERC-20 token pegged to a fiat currency (USDm, USDC,
  USDT). The contract supports a curated list — see `MINI_STABLECOINS`.
- **Native** — Refers to the chain's native asset (CELO on Celo), as
  opposed to ERC-20 tokens.

## Statuses

- **Active** — Escrow is funded and awaiting release or refund.
- **Released** — Funds have been transferred to the seller.
- **Refunded** — Funds have been returned to the buyer.
- **Disputed** — A dispute has been opened; awaiting arbiter resolution.
- **Resolved** — The arbiter has resolved the dispute (released or
  refunded).

## Off-Chain

- **MiniPay** — A Celo-native wallet built into the Opera Mini browser.
  Auto-detected by the reference frontend.
- **Valora** — A standalone Celo wallet.
- **RPC** — Remote Procedure Call endpoint used to talk to the chain.
- **Foundry** — A fast Solidity development toolkit (`forge`, `cast`,
  `anvil`).
- **viem** — A TypeScript library for interacting with EVM chains.
- **NatSpec** — Solidity's native documentation format (`///` comments).
- **JSDoc** — JavaScript/TypeScript's native documentation format
  (`/** ... */`).

## Roles in the Repo

- **Maintainer** — Has merge rights and is responsible for releases.
- **Contributor** — Anyone who opens a PR or issue.
- **Reviewer** — A maintainer or experienced contributor who reviews PRs.
- **Reporter** — Someone who files a bug report or security disclosure.

## Process Terms

- **Conventional Commit** — A commit message format like
  `feat: add X` / `fix: handle Y` / `docs: clarify Z`.
- **SemVer** — Semantic Versioning: `MAJOR.MINOR.PATCH`.
- **CI** — Continuous Integration: automated checks on every PR.
- **Coverage** — The percentage of code exercised by the test suite.

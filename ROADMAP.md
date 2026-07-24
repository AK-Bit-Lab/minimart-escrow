# Roadmap

This roadmap captures the planned direction for **MiniMarket Escrow**. Items
are grouped by horizon and may shift as the project evolves.

> Status legend: ✅ done · 🚧 in progress · 📌 planned · ❓ under discussion

## Now (current iteration)

- ✅ NatSpec on every public/external Solidity function
- ✅ JSDoc on every exported SDK function and constant
- ✅ Typed `EscrowStatus` and `EscrowTokenSymbol` enums
- ✅ Versioned `createDealHash` for off-chain deal identifiers
- ✅ Standard community files (`LICENSE`, `CHANGELOG`, `CONTRIBUTING`,
  `CODE_OF_CONDUCT`, `SECURITY`, `SUPPORT`, `ARCHITECTURE`, `DEPLOYMENT`,
  `TESTING`)
- 🚧 Frontend refactor to consume SDK helpers consistently
- 🚧 Expanded Foundry test coverage (fuzz + invariants)

## Next (next 1–2 milestones)

- 📌 Publish the SDK as a standalone npm package (`@minimarket/sdk`)
- 📌 Add a CI workflow that runs `forge test`, `forge coverage`, and
  `pnpm test` on every PR
- 📌 Add a subgraph / indexer for historical escrow queries
- 📌 Optional meta-transaction support (gasless for buyers via a relayer)
- 📌 Dispute evidence attachment (IPFS hash on-chain)
- 📌 Multi-language README (Spanish, Portuguese, French)

## Later (exploratory)

- ❓ Cross-chain deployment (Celo + Base + Arbitrum) via deterministic
  CREATE2
- ❓ Optional upgradeability via a timelock + transparent proxy
- ❓ Integration with MiniPay's merchant directory
- ❓ Reputation system for repeat buyers/sellers
- ❓ Recurring / subscription-style escrows

## Non-Goals

We explicitly **do not** plan to:

- Add fiat on/off-ramps (handled by MiniPay and partner providers).
- Build a centralized order book (escrows are peer-to-peer).
- Custody user funds outside the on-chain contract.
- Replace the arbiter with a fully autonomous agent (humans remain in the
  loop for disputes).

## How to Influence the Roadmap

- Open a GitHub issue with the `discussion` label.
- Join the community channels listed in [`SUPPORT.md`](./SUPPORT.md).
- Submit a PR — small, focused PRs are the fastest way to land a feature.

## Versioning

We follow [Semantic Versioning](https://semver.org/):

- **MAJOR** — breaking changes to the contract ABI or SDK public API.
- **MINOR** — backward-compatible feature additions.
- **PATCH** — bug fixes and documentation updates.

See [`CHANGELOG.md`](./CHANGELOG.md) for the full history.

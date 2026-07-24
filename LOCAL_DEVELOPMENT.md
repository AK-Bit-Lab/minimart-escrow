# Local Development

This guide walks through setting up a local development environment for
**MiniMarket Escrow**.

## Prerequisites

| Tool       | Version  | Install                                      |
| ---------- | -------- | -------------------------------------------- |
| Node.js    | ≥ 20     | `nvm install 20`                             |
| pnpm       | ≥ 8      | `npm install -g pnpm`                        |
| Foundry    | latest   | `curl -L https://foundry.paradigm.xyz \| bash && foundryup` |
| Git        | ≥ 2.30   | system package manager                       |

## 1. Clone the Repo

```bash
git clone https://github.com/AdekunleBamz/minimarket-escrow.git
cd minimarket-escrow
```

## 2. Install Dependencies

```bash
pnpm install
```

This installs the frontend dependencies (Next.js, React, viem, etc.).

## 3. Install Foundry Dependencies

```bash
forge install
```

This pulls in OpenZeppelin contracts and any other git dependencies.

## 4. Compile

```bash
# Solidity
forge build

# TypeScript (type-check only)
pnpm tsc --noEmit
```

## 5. Run Tests

```bash
# Solidity tests
forge test -vvv

# Frontend lint
pnpm lint
```

## 6. Run a Local Node

```bash
anvil
```

This starts a local EVM-compatible JSON-RPC at `http://127.0.0.1:8545`
with prefunded accounts.

## 7. Deploy Locally

In a separate terminal:

```bash
forge create \
  --rpc-url http://127.0.0.1:8545 \
  --private-key 0xac0974bec39a17e36ba4a6b4d238ff944bacb478cbed5efcae784d7bf4f2ff80 \
  contracts/MiniMarketEscrow.sol:MiniMarketEscrow \
  --constructor-args 0x70997970C51812dc3A010C7d01b50e0d17dc79C8
```

(The private key is one of Anvil's default accounts. The constructor
argument is another default account acting as the initial arbiter.)

## 8. Configure the Frontend

Create `.env.local`:

```bash
NEXT_PUBLIC_ESCROW_ADDRESS=<deployed-address-from-step-7>
NEXT_PUBLIC_CHAIN_ID=31337        # Anvil's default chain ID
```

## 9. Run the Frontend

```bash
pnpm dev
```

Open <http://localhost:3000> in your browser.

## 10. Connect a Wallet

For local development, you can use:

- **MetaMask** — add `http://127.0.0.1:8545` as a custom RPC with chain
  ID `31337`.
- **Anvil's pre-funded accounts** — import one of the private keys
  printed by `anvil` into MetaMask.

## 11. Make a Change

1. Edit a file.
2. Re-run the relevant tests:
   ```bash
   forge test --match-test <name>   # for Solidity
   pnpm tsc --noEmit                # for TypeScript
   ```
3. If everything passes, commit:
   ```bash
   git checkout -b feat/my-change
   git add .
   git commit -m "feat: describe my change"
   git push origin feat/my-change
   ```
4. Open a PR on GitHub.

## 12. Useful Aliases

Add to your shell rc:

```bash
alias mme-forge="forge test -vvv"
alias mme-tsc="pnpm tsc --noEmit"
alias mme-dev="pnpm dev"
alias mme-anvil="anvil"
```

## Troubleshooting

See [`TROUBLESHOOTING.md`](./TROUBLESHOOTING.md) for common issues.

## Editor Setup

### VS Code

Recommended extensions:

- **Solidity** by Juan Blanco
- **ESLint** by Microsoft
- **Prettier** by Prettier
- **Error Lens** by Alexander

### Cursor / Windsurf

The repo includes a `.cursorrules`-style setup via the documentation
files. AI assistants should pick up the conventions from
[`CONTRIBUTING.md`](./CONTRIBUTING.md) and
[`ARCHITECTURE.md`](./ARCHITECTURE.md).

# Troubleshooting

Common problems and how to fix them.

## Build / Install

### `forge: command not found`

Install Foundry:

```bash
curl -L https://foundry.paradigm.xyz | bash
foundryup
```

Then restart your shell.

### `pnpm install` fails on Node 18

The project requires Node.js 20+. Upgrade with `nvm`:

```bash
nvm install 20
nvm use 20
```

### TypeScript errors about missing modules

If you see errors like `Cannot find module 'viem'`, run:

```bash
pnpm install
```

(or `npm install` / `yarn install` depending on your package manager).

## Wallet / Network

### "Wrong network" toast

Your wallet is on a chain other than Celo. Switch to:

- **Celo Mainnet** (chain ID `42220`) for production
- **Celo Sepolia** (chain ID `11142220`) for testing

The frontend will offer to switch automatically.

### "User rejected the request"

You declined the transaction in your wallet. Click the action button again
and approve the prompt.

### "Insufficient funds for gas"

Your wallet does not have enough CELO to pay for gas. On Sepolia, use the
[faucet](https://faucet.celo.org) to get test CELO.

### MiniPay not detected

MiniPay detection only works inside the MiniPay in-app browser. If you are
testing in a regular browser, use MetaMask or Valora instead.

## Transactions

### Transaction stuck pending

1. Open your wallet.
2. Find the pending transaction.
3. Use "Speed up" with a higher gas price, or "Cancel" to discard it.

### "Execution reverted" with no reason

The contract reverted without a message. Common causes:

- Trying to release/refund an escrow that is not in the right state.
- Sending funds to the zero address.
- Sending an amount of zero.

Check the function you called and the current escrow status.

### Approval transaction fails

- Make sure the token is in `MINI_STABLECOINS`.
- Make sure you have enough balance to cover both the approval and the
  escrow amount.
- Some wallets require you to set a custom approval amount — try approving
  the exact amount first.

## Frontend

### Page is blank

1. Open the browser dev tools console.
2. Look for errors.
3. Common causes:
   - Missing `NEXT_PUBLIC_ESCROW_ADDRESS` env var.
   - RPC endpoint unreachable.
   - Wallet on the wrong chain.

### Balances show as 0

- The wallet is not connected. Click "Connect wallet".
- The wallet is on the wrong chain. Switch to Celo.
- The RPC endpoint is rate-limited. Wait a moment and refresh.

### "Cannot read properties of undefined"

This usually means the SDK returned an unexpected shape. Check:

- The contract address in `NEXT_PUBLIC_ESCROW_ADDRESS` is correct.
- The ABI in `MINI_MARKET_ESCROW_ABI` matches the deployed contract.

## Deployment

### `forge create` fails with "insufficient funds"

The deployer wallet does not have enough CELO. Fund it and retry.

### `forge verify-contract` fails

- Make sure the compiler version matches (`forge build --version`).
- Make sure the API key is set.
- Make sure the contract is not already verified.

## Getting Help

If none of the above helps, see [`SUPPORT.md`](./SUPPORT.md) for how to
ask for help, and [`SECURITY.md`](./SECURITY.md) for how to report
vulnerabilities.

# Deployment Guide

This guide walks through deploying the **MiniMarket Escrow** contract to Celo
(mainnet or Sepolia testnet) and wiring the frontend to the deployed address.

## Prerequisites

- [Foundry](https://book.getfoundry.sh/getting-started/installation) (`forge`,
  `cast`, `anvil`)
- A Celo-compatible wallet with sufficient CELO for gas
- Node.js 20+ and `pnpm` / `npm` / `yarn`
- An RPC endpoint (e.g. [Celo official RPC](https://docs.celo.org),
  [Celoscope](https://celoscan.io), or a private provider)

## 1. Configure Environment

Create a `.env` file in the project root (do **not** commit it):

```bash
# Private key of the deployer (must have CELO for gas)
PRIVATE_KEY=0x...

# RPC endpoints
CELO_MAINNET_RPC=https://forno.celo.org
CELO_SEPOLIA_RPC=https://rpc.alfajores.celo-testnet.org

# Optional: block explorer API keys for verification
CELOSCAN_API_KEY=
```

> ⚠️ Never commit `.env` or any file containing a private key. The default
> `.gitignore` already excludes it.

## 2. Compile

```bash
forge build
```

This produces the artifacts under `out/` and `cache/`.

## 3. Run Tests

```bash
forge test -vvv
```

All tests should pass before deploying. If you are adding new behavior, add
tests first.

## 4. Deploy to Celo Sepolia (Testnet)

```bash
forge create \
  --rpc-url "$CELO_SEPOLIA_RPC" \
  --private-key "$PRIVATE_KEY" \
  contracts/MiniMarketEscrow.sol:MiniMarketEscrow \
  --constructor-args <INITIAL_ARBITER_ADDRESS>
```

Replace `<INITIAL_ARBITER_ADDRESS>` with the address that should act as the
initial arbiter (typically a multisig or a trusted EOA).

Save the deployed address — you will need it for the frontend.

## 5. Deploy to Celo Mainnet

```bash
forge create \
  --rpc-url "$CELO_MAINNET_RPC" \
  --private-key "$PRIVATE_KEY" \
  contracts/MiniMarketEscrow.sol:MiniMarketEscrow \
  --constructor-args <INITIAL_ARBITER_ADDRESS>
```

> 🛑 Double-check the constructor argument and the RPC URL. Mainnet
> deployments are **irreversible**.

## 6. Verify on Block Explorer

```bash
forge verify-contract \
  --rpc-url "$CELO_MAINNET_RPC" \
  --etherscan-api-key "$CELOSCAN_API_KEY" \
  --compiler-version "v0.8.20+commit.a1b79de6" \
  <DEPLOYED_ADDRESS> \
  contracts/MiniMarketEscrow.sol:MiniMarketEscrow
```

(Adjust the compiler version to match the one reported by `forge build`.)

## 7. Wire the Frontend

Set the deployed address in your frontend environment:

```bash
# .env.local (frontend)
NEXT_PUBLIC_ESCROW_ADDRESS=<DEPLOYED_ADDRESS>
NEXT_PUBLIC_CHAIN_ID=42220            # 42220 = Celo mainnet, 11142220 = Sepolia
```

Restart the Next.js dev server after changing env vars.

## 8. Smoke Test

1. Open the frontend in MiniPay (or MetaMask pointed at Celo).
2. Create a small escrow (e.g. 0.01 CELO) with a known seller.
3. Release it from the buyer side.
4. Confirm the seller balance increased and the escrow shows `Released`.

## 9. Post-Deployment Checklist

- [ ] Contract verified on the block explorer
- [ ] Source published (if using a different compiler version)
- [ ] Arbiter address confirmed and documented
- [ ] Frontend env vars set in production
- [ ] Monitoring / alerting configured for `EscrowCreated`,
      `EscrowReleased`, `EscrowRefunded`, `EscrowDisputed`,
      `EscrowResolved` events
- [ ] Incident response contact published (see `SECURITY.md`)

## 10. Upgrades

The contract is **not upgradeable by design**. To roll out a new version:

1. Deploy a new instance.
2. Migrate state (if any) — note that escrows are self-contained, so
   migration is typically unnecessary.
3. Update `NEXT_PUBLIC_ESCROW_ADDRESS` in the frontend.
4. Announce the migration in `CHANGELOG.md` and the release notes.

## Troubleshooting

| Symptom                              | Likely cause                  | Fix                                  |
| ------------------------------------ | ----------------------------- | ------------------------------------ |
| `insufficient funds for gas`         | Deployer wallet low on CELO   | Fund the wallet from a faucet        |
| `nonce too low`                      | Stuck pending transaction     | Speed up or cancel the old tx        |
| `Ownable: caller is not the owner`   | Wrong signer                  | Re-check `PRIVATE_KEY`               |
| Frontend shows wrong chain           | Wallet on a different network | Switch wallet to Celo / Sepolia      |

# Monitoring

This document describes how to monitor a deployed **MiniMarketEscrow**
contract in production.

## Why Monitor?

- Detect anomalies (unusual volume, stuck escrows, etc.).
- Get alerted on operator actions (`ArbiterUpdated`, `Paused`,
  `Unpaused`).
- Provide data for dashboards and analytics.

## Events to Watch

| Event              | Why                                              |
| ------------------ | ------------------------------------------------ |
| `EscrowCreated`    | Track new deals; volume metrics                  |
| `EscrowFunded`     | Confirm funding; detect stuck escrows            |
| `EscrowReleased`   | Track successful completions                     |
| `EscrowRefunded`   | Track refunds; detect abuse                      |
| `EscrowDisputed`   | Alert on disputes; SLA tracking                  |
| `EscrowResolved`   | Track arbiter activity                           |
| `ArbiterUpdated`   | **Critical** — alert immediately                 |
| `Paused`           | **Critical** — alert immediately                 |
| `Unpaused`         | **Critical** — alert immediately                 |

## Subscribing

### Using viem

```ts
import { createPublicClient, http } from "viem";
import { celo } from "viem/chains";
import { MINI_MARKET_ESCROW_ABI } from "@/lib/minimarket-sdk";

const client = createPublicClient({ chain: celo, transport: http() });

client.watchContractEvent({
  address: ESCROW_ADDRESS,
  abi: MINI_MARKET_ESCROW_ABI,
  eventName: "ArbiterUpdated",
  onLogs: (logs) => alertSecurityTeam(logs),
});
```

### Using cast

```bash
cast log --rpc-url "$CELO_MAINNET_RPC" \
  --from-block latest \
  --address "$ESCROW_ADDRESS" \
  "ArbiterUpdated(address,address)" --follow
```

## Alerting

Recommended alerts:

- **Critical** (page on-call):
  - `ArbiterUpdated` to an unknown address
  - `Paused` / `Unpaused`
  - Any revert with a high frequency (> 10/min)
- **Warning** (Slack):
  - `EscrowDisputed` (any)
  - `EscrowRefunded` rate > 20% of `EscrowCreated` rate
- **Info** (dashboard):
  - `EscrowCreated` / `EscrowReleased` counts per hour

## Metrics

Useful metrics to track:

- Total escrows created (lifetime, 24h, 7d)
- Total volume by asset (CELO, USDm, USDC, USDT)
- Average time from `EscrowCreated` to `EscrowReleased`
- Dispute rate (disputes / created)
- Refund rate (refunds / created)
- Gas used per operation (track via `forge test --gas-report`)

## Dashboards

A reference Grafana dashboard JSON can be found in
`docs/grafana-dashboard.json` (if present). It includes:

- Event rate panels
- Volume panels
- SLA panels (time-to-release, time-to-resolve)

## Logging

- Log every event with its full decoded payload.
- Include the block number, tx hash, and log index for correlation.
- Retain logs for at least 1 year for compliance / debugging.

## Incident Response

If monitoring detects an anomaly:

1. **Confirm** — check the block explorer for the same event.
2. **Assess** — is this expected behavior or an attack?
3. **Communicate** — notify the team via the on-call channel.
4. **Mitigate** — if needed, `pause()` the contract (owner only).
5. **Post-mortem** — document in [`SECURITY.md`](./SECURITY.md) and
   update monitoring to catch it earlier next time.

## Tools

- **Dune Analytics** — public dashboards for Celo.
- **Celoscope** — event logs and contract verification.
- **Tenderly** — transaction simulation and debugging.
- **OpenZeppelin Defender** — automated monitoring and admin operations.

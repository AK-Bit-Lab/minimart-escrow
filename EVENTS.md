# Contract Events

This document lists every event emitted by the **MiniMarketEscrow**
contract, its parameters, and when it is emitted.

## Index

- [`EscrowCreated`](#escrowcreated)
- [`EscrowFunded`](#escrowfunded)
- [`EscrowReleased`](#escrowreleased)
- [`EscrowRefunded`](#escrowrefunded)
- [`EscrowDisputed`](#escrowdisputed)
- [`EscrowResolved`](#escrowresolved)
- [`ArbiterUpdated`](#arbiterupdated)
- [`Paused`](#paused)
- [`Unpaused`](#unpaused)

---

## `EscrowCreated`

Emitted when a new escrow is created (before funding).

```solidity
event EscrowCreated(
    uint256 indexed escrowId,
    address indexed buyer,
    address indexed seller,
    address arbiter,
    address token,        // address(0) for native CELO
    uint256 amount,
    bytes32 dealHash,
    string label
);
```

| Field       | Notes                                              |
| ----------- | -------------------------------------------------- |
| `escrowId`  | The new escrow's ID                                |
| `buyer`     | Address that funded (or will fund) the escrow      |
| `seller`    | Recipient on release                               |
| `arbiter`   | Address authorized to resolve disputes             |
| `token`     | ERC-20 address, or `address(0)` for native CELO   |
| `amount`    | Amount in the token's smallest unit                |
| `dealHash`  | Off-chain deal identifier (from `createDealHash`)  |
| `label`     | Human-readable label                               |

## `EscrowFunded`

Emitted when the escrow receives its funds (separate from creation for
two-step flows; emitted immediately for single-step flows).

```solidity
event EscrowFunded(uint256 indexed escrowId, uint256 amount);
```

## `EscrowReleased`

Emitted when funds are released to the seller.

```solidity
event EscrowReleased(
    uint256 indexed escrowId,
    address indexed seller,
    uint256 amount
);
```

## `EscrowRefunded`

Emitted when funds are refunded to the buyer.

```solidity
event EscrowRefunded(
    uint256 indexed escrowId,
    address indexed buyer,
    uint256 amount
);
```

## `EscrowDisputed`

Emitted when a dispute is opened.

```solidity
event EscrowDisputed(
    uint256 indexed escrowId,
    address indexed openedBy,
    string reason
);
```

## `EscrowResolved`

Emitted when the arbiter resolves a dispute.

```solidity
event EscrowResolved(
    uint256 indexed escrowId,
    address indexed beneficiary,
    uint256 amount,
    bool refundToBuyer
);
```

## `ArbiterUpdated`

Emitted when the owner changes the arbiter.

```solidity
event ArbiterUpdated(
    address indexed previousArbiter,
    address indexed newArbiter
);
```

## `Paused`

Emitted when the owner pauses the contract.

```solidity
event Paused(address indexed account);
```

## `Unpaused`

Emitted when the owner unpauses the contract.

```solidity
event Unpaused(address indexed account);
```

## Subscribing to Events

From the SDK:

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

From `cast`:

```bash
cast log --rpc-url "$CELO_MAINNET_RPC" \
  --from-block latest \
  --address "$ESCROW_ADDRESS" \
  "EscrowCreated(uint256,address,address,address,address,uint256,bytes32,string)"
```

## Indexing Tips

- All IDs and addresses are `indexed` — filter on them in your indexer for
  efficient queries.
- `dealHash` is **not** indexed (it's 32 bytes and rarely used as a filter
  key). If you need to look up by deal hash, store it in your indexer's
  database.
- `label` is a `string` — treat it as opaque user input. Do not parse it.

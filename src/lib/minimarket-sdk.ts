import {
  erc20Abi,
  formatUnits,
  getAddress,
  isAddress,
  keccak256,
  parseUnits,
  stringToBytes,
  type Address,
  type Hex,
  type WalletClient,
} from "viem";

/**
 * Canonical EVM zero address (`0x0000…0000`). Exposed as a constant so callers
 * can compare against it without hard-coding the literal string. The contract
 * uses this sentinel to denote native CELO escrows.
 */
export const MINI_ZERO_ADDRESS = "0x0000000000000000000000000000000000000000" as Address;

/**
 * Sentinel value used as the `arbiter` argument when a buyer does not want
 * to nominate a specific arbiter. The contract treats this as "fall back to
 * the contract owner", so callers can detect the intent by comparing against
 * this constant instead of hard-coding the zero address.
 */
export const MINI_DEFAULT_ARBITER = MINI_ZERO_ADDRESS;

/**
 * Version tag mixed into the deal hash payload. Bump this string whenever the
 * canonical deal-hash format changes (field order, normalization, casing, ...)
 * so previously generated hashes can be detected and rejected by the contract
 * or off-chain verifiers.
 */
export const MINI_DEAL_HASH_VERSION = "mini-market-escrow-v1";

/**
 * Maximum length (in characters) of a deal label after normalization. The
 * limit keeps on-chain deal hashes stable and prevents users from stuffing
 * arbitrarily long strings into the `label` field.
 */
export const MINI_MAX_LABEL_LENGTH = 180;

/**
 * Maximum number of fractional digits accepted by `normalizeAmount` and
 * `isValidEscrowAmount`. Matches the maximum decimals used by any supported
 * token (CELO = 18) so no precision is lost when parsing user input.
 */
export const MINI_MAX_AMOUNT_DECIMALS = 18;

/**
 * Maximum number of fractional digits shown by `formatEscrowAmount`. The
 * helper truncates beyond this and trims trailing zeros so the UI stays
 * compact (e.g. `1.5` instead of `1.5000000`).
 */
export const MINI_DISPLAY_DECIMALS = 4;

/**
 * Default label used by `createDealHash` when the caller does not supply
 * one. Centralized so the fallback string is consistent across the SDK and
 * any off-chain verifier.
 */
export const MINI_DEAL_HASH_FALLBACK_LABEL = "Escrow deal";

/**
 * Field separator used by `createDealHash` when joining the canonical deal
 * payload. Centralized so the separator can be changed in one place if the
 * hash format ever needs to evolve. Must be a single character that cannot
 * appear in any of the joined fields (addresses, labels, amounts, symbols).
 */
export const MINI_DEAL_HASH_SEPARATOR = "|";

/**
 * Default number of leading characters (including the `0x` prefix) kept by
 * `shortenAddress` when rendering compact addresses in the UI.
 */
export const MINI_DEFAULT_ADDRESS_HEAD = 6;

/**
 * Default number of trailing characters kept by `shortenAddress` when
 * rendering compact addresses in the UI.
 */
export const MINI_DEFAULT_ADDRESS_TAIL = 4;

/**
 * Chain metadata for the Celo networks the SDK targets. `mainnet` is the
 * production Celo network (chain id 42220); `sepolia` is the public testnet
 * (chain id 11142220). Use these constants when constructing viem clients
 * or building block-explorer links.
 */
export const MINI_CHAIN = {
  mainnet: {
    id: 42220,
    name: "Celo",
    rpcUrl: "https://forno.celo.org",
    explorerUrl: "https://celoscan.io",
  },
  sepolia: {
    id: 11142220,
    name: "Celo Sepolia",
    rpcUrl: "https://forno.celo-sepolia.celo-testnet.org",
    explorerUrl: "https://sepolia.celoscan.io",
  },
} as const;

/**
 * Canonical metadata for the stablecoins supported by the escrow contract on
 * Celo mainnet. Each entry exposes the on-chain `address`, the human-readable
 * `symbol`, and the token `decimals` used by `parseEscrowAmount` /
 * `formatEscrowAmount`. Update these values when adding new supported tokens.
 */
export const MINI_STABLECOINS = {
  USDm: {
    symbol: "USDm",
    decimals: 18,
    address: "0x765DE816845861e75A25fCA122bb6898B8B1282a" as Address,
  },
  USDC: {
    symbol: "USDC",
    decimals: 6,
    address: "0xcebA9300f2b948710d2653dD7B07f33A8B32118C" as Address,
  },
  USDT: {
    symbol: "USDT",
    decimals: 6,
    address: "0x48065fbbe25f71c9282ddf5e1cd6d6a887483d5e" as Address,
  },
} as const;

/**
 * Union of supported escrow token symbols. Includes the three configured
 * stablecoins (USDm, USDC, USDT) plus "CELO" for native value transfers.
 */
export type EscrowTokenSymbol = keyof typeof MINI_STABLECOINS | "CELO";

/**
 * Reverse-lookup helper: returns the `EscrowTokenSymbol` for a given token
 * address, or `null` when the address is not one of the supported tokens.
 * The zero address maps to "CELO" (native value); null/undefined inputs
 * also return `null` so callers can safely pass untrusted values.
 */
export function symbolForTokenAddress(tokenAddress: Address | null | undefined): EscrowTokenSymbol | null {
  if (!tokenAddress) return null;
  if (tokenAddress.toLowerCase() === MINI_ZERO_ADDRESS.toLowerCase()) return "CELO";
  const lower = tokenAddress.toLowerCase();
  // Iterate only the stablecoin keys (the actual keys of MINI_STABLECOINS) so
  // TypeScript can index the table without an unsafe cast. "CELO" is handled
  // by the zero-address branch above and is not a key of MINI_STABLECOINS.
  for (const key of Object.keys(MINI_STABLECOINS) as Array<keyof typeof MINI_STABLECOINS>) {
    if (MINI_STABLECOINS[key].address.toLowerCase() === lower) return key;
  }
  return null;
}

/**
 * Human-readable escrow lifecycle states. Mirrors the on-chain `EscrowStatus`
 * enum so the SDK can map numeric values to labels without re-exporting the
 * Solidity type.
 */
export type EscrowStatus =
  | "None"
  | "Funded"
  | "Released"
  | "Refunded"
  | "Disputed"
  | "ResolvedToSeller"
  | "ResolvedToBuyer";

/**
 * Validates that `value` is a valid EVM address and returns it in checksummed
 * form. Throws a descriptive error (prefixed with `label`) when the value is
 * missing, empty, or not a valid address. Use this at SDK entry points to
 * fail fast on bad input instead of letting viem throw a less helpful error.
 */
export function assertAddress(value: string | undefined | null, label = "address"): Address {
  if (!value || !isAddress(value)) {
    throw new Error(`${label} is not a valid EVM address`);
  }

  return getAddress(value);
}

/**
 * Returns a shortened EVM address like `0x1234...abcd` for compact UI display.
 * `head` controls the number of leading characters kept (default 6, including
 * the `0x` prefix) and `tail` controls the trailing characters (default 4).
 * Returns an empty string when the input is falsy.
 */
export function shortenAddress(
  address: Address | string,
  head: number = MINI_DEFAULT_ADDRESS_HEAD,
  tail: number = MINI_DEFAULT_ADDRESS_TAIL,
): string {
  if (!address) return "";
  return `${address.slice(0, head)}...${address.slice(-tail)}`;
}

/**
 * Normalizes free-form text input (deal labels, descriptions) by:
 * - falling back to `fallback` when the input is null/undefined/empty,
 * - collapsing all whitespace runs into single spaces,
 * - trimming leading/trailing whitespace,
 * - capping the length at 180 characters to keep on-chain deal hashes stable.
 */
export function normalizeText(value: string | undefined | null, fallback = ""): string {
  return (value ?? fallback).replace(/\s+/g, " ").trim().slice(0, MINI_MAX_LABEL_LENGTH);
}

/**
 * Returns true when the given value is the EVM zero address
 * (`0x0000…0000`). The contract uses this sentinel to denote native CELO
 * escrows, so this helper is the canonical way to detect that case without
 * hard-coding the address string. Comparison is case-insensitive.
 */
export function isZeroAddress(value: string | null | undefined): boolean {
  if (!value) return false;
  return value.toLowerCase() === MINI_ZERO_ADDRESS.toLowerCase();
}

/**
 * Normalizes a user-entered amount string for use with parseUnits:
 * - strips thousands separators (commas),
 * - trims whitespace,
 * - enforces a positive decimal with at most 18 fractional digits,
 * - throws a descriptive error when the input is malformed or non-positive.
 */
export function normalizeAmount(value: string): string {
  const normalized = value.replace(/,/g, "").trim();
  const pattern = new RegExp(`^\\d+(\\.\\d{1,${MINI_MAX_AMOUNT_DECIMALS}})?$`);
  if (!pattern.test(normalized)) {
    throw new Error("Enter a valid amount");
  }

  if (Number(normalized) <= 0) {
    throw new Error("Amount must be greater than zero");
  }

  return normalized;
}

/**
 * Non-throwing validator for user-entered escrow amounts. Returns true when
 * the input is a non-empty, positive decimal with at most 18 fractional
 * digits (matching `normalizeAmount`'s rules). Use this for input gating
 * before calling `normalizeAmount` or `parseEscrowAmount`.
 */
export function isValidEscrowAmount(value: string | undefined | null): boolean {
  if (!value) return false;
  const normalized = value.replace(/,/g, "").trim();
  const pattern = new RegExp(`^\\d+(\\.\\d{1,${MINI_MAX_AMOUNT_DECIMALS}})?$`);
  if (!pattern.test(normalized)) return false;
  return Number(normalized) > 0;
}

/**
 * Returns the on-chain decimals for a given escrow token symbol.
 * CELO uses 18 decimals; stablecoins use their respective token decimals.
 */
export function decimalsForSymbol(symbol: EscrowTokenSymbol): number {
  if (symbol === "CELO") return 18;
  return MINI_STABLECOINS[symbol].decimals;
}

/**
 * Parses a user-entered decimal amount into the raw bigint representation
 * expected by the escrow contract, using the correct decimals for `symbol`.
 * Throws when the amount is malformed or non-positive.
 */
export function parseEscrowAmount(amount: string, symbol: EscrowTokenSymbol): bigint {
  return parseUnits(normalizeAmount(amount), decimalsForSymbol(symbol));
}

/**
 * Formats a raw token amount (bigint) into a human-readable decimal string
 * using the correct decimals for `symbol`. The fractional part is capped at
 * 4 digits and trailing zeros are trimmed so the output stays compact for
 * UI display (e.g. `1.5` instead of `1.5000`).
 */
export function formatEscrowAmount(value: bigint, symbol: EscrowTokenSymbol): string {
  const raw = formatUnits(value, decimalsForSymbol(symbol));
  const [whole, fraction = ""] = raw.split(".");
  const trimmed = fraction.slice(0, MINI_DISPLAY_DECIMALS).replace(/0+$/, "");
  return trimmed ? `${whole}.${trimmed}` : whole;
}

/**
 * Builds a deterministic keccak256 deal hash from the canonical escrow inputs.
 * The hash is used as the on-chain `dealHash` so the same deal parameters
 * always resolve to the same escrow id. Includes a version tag so future
 * format changes can be detected and old hashes rejected.
 */
export function createDealHash(input: {
  buyer: string;
  seller: string;
  label: string;
  amount: string;
  symbol: EscrowTokenSymbol;
}): Hex {
  const payload = [
    MINI_DEAL_HASH_VERSION,
    input.buyer.toLowerCase(),
    input.seller.toLowerCase(),
    normalizeText(input.label, MINI_DEAL_HASH_FALLBACK_LABEL).toLowerCase(),
    normalizeAmount(input.amount),
    input.symbol,
  ].join(MINI_DEAL_HASH_SEPARATOR);

  return keccak256(stringToBytes(payload));
}

/**
 * Hand-maintained ABI for the MiniMarketEscrow contract. Kept in sync with
 * `contracts/MiniMarketEscrow.sol` so the SDK can encode/decode calls without
 * importing the artifact. When adding new public/external functions or
 * read-only getters to the contract, mirror them here.
 */
export const MINI_MARKET_ESCROW_ABI = [
  {
    type: "constructor",
    inputs: [{ name: "initialOwner_", type: "address", internalType: "address" }],
    stateMutability: "nonpayable",
  },
  {
    type: "function",
    name: "owner",
    inputs: [],
    outputs: [{ name: "", type: "address", internalType: "address" }],
    stateMutability: "view",
  },
  {
    type: "function",
    name: "createNativeEscrow",
    inputs: [
      { name: "seller", type: "address", internalType: "address" },
      { name: "arbiter", type: "address", internalType: "address" },
      { name: "dealHash", type: "bytes32", internalType: "bytes32" },
    ],
    outputs: [{ name: "escrowId", type: "uint256", internalType: "uint256" }],
    stateMutability: "payable",
  },
  {
    type: "function",
    name: "createTokenEscrow",
    inputs: [
      { name: "seller", type: "address", internalType: "address" },
      { name: "arbiter", type: "address", internalType: "address" },
      { name: "token", type: "address", internalType: "address" },
      { name: "amount", type: "uint256", internalType: "uint256" },
      { name: "dealHash", type: "bytes32", internalType: "bytes32" },
    ],
    outputs: [{ name: "escrowId", type: "uint256", internalType: "uint256" }],
    stateMutability: "nonpayable",
  },
  {
    type: "function",
    name: "release",
    inputs: [{ name: "escrowId", type: "uint256", internalType: "uint256" }],
    outputs: [],
    stateMutability: "nonpayable",
  },
  {
    type: "function",
    name: "refund",
    inputs: [{ name: "escrowId", type: "uint256", internalType: "uint256" }],
    outputs: [],
    stateMutability: "nonpayable",
  },
  {
    type: "function",
    name: "openDispute",
    inputs: [{ name: "escrowId", type: "uint256", internalType: "uint256" }],
    outputs: [],
    stateMutability: "nonpayable",
  },
  {
    type: "function",
    name: "resolveDispute",
    inputs: [
      { name: "escrowId", type: "uint256", internalType: "uint256" },
      { name: "releaseToSeller", type: "bool", internalType: "bool" },
    ],
    outputs: [],
    stateMutability: "nonpayable",
  },
  {
    type: "function",
    name: "escrows",
    inputs: [{ name: "escrowId", type: "uint256", internalType: "uint256" }],
    outputs: [
      { name: "buyer", type: "address", internalType: "address" },
      { name: "seller", type: "address", internalType: "address" },
      { name: "arbiter", type: "address", internalType: "address" },
      { name: "token", type: "address", internalType: "address" },
      { name: "amount", type: "uint256", internalType: "uint256" },
      { name: "dealHash", type: "bytes32", internalType: "bytes32" },
      { name: "createdAt", type: "uint64", internalType: "uint64" },
      { name: "status", type: "uint8", internalType: "enum MiniMarketEscrow.EscrowStatus" },
    ],
    stateMutability: "view",
  },
  {
    type: "function",
    name: "marketSnapshot",
    inputs: [{ name: "token", type: "address", internalType: "address" }],
    outputs: [
      { name: "escrowCount", type: "uint256", internalType: "uint256" },
      { name: "closedCount", type: "uint256", internalType: "uint256" },
      { name: "nativeTvl", type: "uint256", internalType: "uint256" },
      { name: "nativeVolume", type: "uint256", internalType: "uint256" },
      { name: "tokenTvl", type: "uint256", internalType: "uint256" },
      { name: "tokenVolume", type: "uint256", internalType: "uint256" },
    ],
    stateMutability: "view",
  },
  {
    type: "function",
    name: "tvlNative",
    inputs: [],
    outputs: [{ name: "", type: "uint256", internalType: "uint256" }],
    stateMutability: "view",
  },
  {
    type: "function",
    name: "totalVolumeNative",
    inputs: [],
    outputs: [{ name: "", type: "uint256", internalType: "uint256" }],
    stateMutability: "view",
  },
  {
    type: "function",
    name: "tvlByToken",
    inputs: [{ name: "token", type: "address", internalType: "address" }],
    outputs: [{ name: "", type: "uint256", internalType: "uint256" }],
    stateMutability: "view",
  },
  {
    type: "function",
    name: "totalVolumeByToken",
    inputs: [{ name: "token", type: "address", internalType: "address" }],
    outputs: [{ name: "", type: "uint256", internalType: "uint256" }],
    stateMutability: "view",
  },
  {
    type: "function",
    name: "totalEscrows",
    inputs: [],
    outputs: [{ name: "", type: "uint256", internalType: "uint256" }],
    stateMutability: "view",
  },
  {
    type: "function",
    name: "totalClosedEscrows",
    inputs: [],
    outputs: [{ name: "", type: "uint256", internalType: "uint256" }],
    stateMutability: "view",
  },
  { type: "receive", stateMutability: "payable" },
] as const;

/**
 * Approves the escrow contract to pull `amount` of an ERC-20 token on behalf
 * of the connected wallet. Must be called before `createTokenEscrow` for
 * non-zero amounts. Returns the pending write contract request.
 */
export async function approveEscrowToken(input: {
  walletClient: WalletClient;
  tokenAddress: Address;
  escrowAddress: Address;
  amount: bigint;
}) {
  const [account] = await input.walletClient.getAddresses();
  return input.walletClient.writeContract({
    account,
    chain: input.walletClient.chain,
    address: input.tokenAddress,
    abi: erc20Abi,
    functionName: "approve",
    args: [input.escrowAddress, input.amount],
  });
}

/**
 * Creates a new escrow funded with native CELO. The `amount` is sent as
 * `msg.value` along with the transaction. `dealHash` should be produced via
 * `createDealHash` so the same deal parameters always resolve to the same id.
 */
export async function createNativeEscrow(input: {
  walletClient: WalletClient;
  escrowAddress: Address;
  seller: Address;
  arbiter: Address;
  dealHash: Hex;
  amount: bigint;
}) {
  const [account] = await input.walletClient.getAddresses();
  return input.walletClient.writeContract({
    account,
    chain: input.walletClient.chain,
    address: input.escrowAddress,
    abi: MINI_MARKET_ESCROW_ABI,
    functionName: "createNativeEscrow",
    args: [input.seller, input.arbiter, input.dealHash],
    value: input.amount,
  });
}

/**
 * Creates a new escrow funded with an ERC-20 token. The caller must have
 * approved the escrow contract to pull `amount` of `tokenAddress` first
 * (see `approveEscrowToken`). `dealHash` should be produced via
 * `createDealHash` so the same deal parameters always resolve to the same id.
 */
export async function createTokenEscrow(input: {
  walletClient: WalletClient;
  escrowAddress: Address;
  seller: Address;
  arbiter: Address;
  tokenAddress: Address;
  dealHash: Hex;
  amount: bigint;
}) {
  const [account] = await input.walletClient.getAddresses();
  return input.walletClient.writeContract({
    account,
    chain: input.walletClient.chain,
    address: input.escrowAddress,
    abi: MINI_MARKET_ESCROW_ABI,
    functionName: "createTokenEscrow",
    args: [input.seller, input.arbiter, input.tokenAddress, input.amount, input.dealHash],
  });
}

/**
 * Releases the funds of a funded escrow to the seller. Callable by the buyer
 * (signals satisfaction) or by the configured arbiter. Returns the pending
 * write contract request.
 */
export async function releaseEscrow(input: {
  walletClient: WalletClient;
  escrowAddress: Address;
  escrowId: bigint;
}) {
  const [account] = await input.walletClient.getAddresses();
  return input.walletClient.writeContract({
    account,
    chain: input.walletClient.chain,
    address: input.escrowAddress,
    abi: MINI_MARKET_ESCROW_ABI,
    functionName: "release",
    args: [input.escrowId],
  });
}

/**
 * Refunds the funds of a funded escrow back to the buyer. Callable by the
 * seller (signals cancellation) or by the configured arbiter. Returns the
 * pending write contract request.
 */
export async function refundEscrow(input: {
  walletClient: WalletClient;
  escrowAddress: Address;
  escrowId: bigint;
}) {
  const [account] = await input.walletClient.getAddresses();
  return input.walletClient.writeContract({
    account,
    chain: input.walletClient.chain,
    address: input.escrowAddress,
    abi: MINI_MARKET_ESCROW_ABI,
    functionName: "refund",
    args: [input.escrowId],
  });
}

/**
 * Opens a dispute on a funded escrow, freezing it until the configured
 * arbiter resolves it. Callable by the buyer or the seller. Returns the
 * pending write contract request.
 */
export async function openEscrowDispute(input: {
  walletClient: WalletClient;
  escrowAddress: Address;
  escrowId: bigint;
}) {
  const [account] = await input.walletClient.getAddresses();
  return input.walletClient.writeContract({
    account,
    chain: input.walletClient.chain,
    address: input.escrowAddress,
    abi: MINI_MARKET_ESCROW_ABI,
    functionName: "openDispute",
    args: [input.escrowId],
  });
}

/**
 * Resolves a disputed escrow. Only the configured arbiter (or the contract
 * owner when no arbiter was set) may call this. When `releaseToSeller` is
 * true the funds go to the seller; otherwise they are refunded to the buyer.
 * Returns the pending write contract request.
 */
export async function resolveEscrowDispute(input: {
  walletClient: WalletClient;
  escrowAddress: Address;
  escrowId: bigint;
  releaseToSeller: boolean;
}) {
  const [account] = await input.walletClient.getAddresses();
  return input.walletClient.writeContract({
    account,
    chain: input.walletClient.chain,
    address: input.escrowAddress,
    abi: MINI_MARKET_ESCROW_ABI,
    functionName: "resolveDispute",
    args: [input.escrowId, input.releaseToSeller],
  });
}

const STATUS_LABELS: Record<number, EscrowStatus> = {
  0: "None",
  1: "Funded",
  2: "Released",
  3: "Refunded",
  4: "Disputed",
  5: "ResolvedToSeller",
  6: "ResolvedToBuyer",
};

/**
 * Maps the numeric escrow status returned by the contract to a human-readable
 * label. Unknown values fall back to "None" so the UI never crashes on a
 * future status the SDK has not been updated for yet.
 */
export function statusLabel(status: number): EscrowStatus {
  return STATUS_LABELS[status] ?? "None";
}

/**
 * Reads a single escrow record from the contract and returns a typed object
 * with named fields (buyer, seller, arbiter, token, amount, dealHash,
 * createdAt, status). Returns `null` when the storage slot has never been
 * written, which is detected by checking that the buyer is the zero address.
 */
export async function readEscrow(input: {
  publicClient: import("viem").PublicClient;
  escrowAddress: Address;
  escrowId: bigint;
}) {
  const raw = (await input.publicClient.readContract({
    address: input.escrowAddress,
    abi: MINI_MARKET_ESCROW_ABI,
    functionName: "escrows",
    args: [input.escrowId],
  })) as readonly [Address, Address, Address, Address, bigint, Hex, bigint, number];

  if (raw[0].toLowerCase() === MINI_ZERO_ADDRESS.toLowerCase()) {
    return null;
  }

  return {
    escrowId: input.escrowId,
    buyer: raw[0],
    seller: raw[1],
    arbiter: raw[2],
    token: raw[3],
    amount: raw[4],
    dealHash: raw[5],
    createdAt: raw[6],
    status: Number(raw[7]),
  };
}

/**
 * Reads the aggregate market metrics for a given token from the contract and
 * returns a typed object with escrowCount, closedCount, nativeTvl,
 * nativeVolume, tokenTvl and tokenVolume. Pass the zero address to read the
 * native (CELO) bucket, or a stablecoin address to read that token's bucket.
 */
export async function readMarketSnapshot(input: {
  publicClient: import("viem").PublicClient;
  escrowAddress: Address;
  token: Address;
}) {
  const raw = (await input.publicClient.readContract({
    address: input.escrowAddress,
    abi: MINI_MARKET_ESCROW_ABI,
    functionName: "marketSnapshot",
    args: [input.token],
  })) as readonly [bigint, bigint, bigint, bigint, bigint, bigint];

  return {
    escrowCount: raw[0],
    closedCount: raw[1],
    nativeTvl: raw[2],
    nativeVolume: raw[3],
    tokenTvl: raw[4],
    tokenVolume: raw[5],
  };
}

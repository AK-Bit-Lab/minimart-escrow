# Changelog

All notable changes to MiniMarket Escrow will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [Unreleased]

### Added
- Comprehensive NatSpec documentation for every public, external and private
  function in `MiniMarketEscrow.sol`.
- JSDoc for every exported helper, constant and type in
  `src/lib/minimarket-sdk.ts`.
- New SDK helpers: `readEscrow`, `readMarketSnapshot`, `isValidEscrowAmount`,
  `formatEscrowAmount`, `symbolForTokenAddress`, `shortenAddress`,
  `isZeroAddress`.
- New SDK constants: `MINI_DEFAULT_ARBITER`, `MINI_DEAL_HASH_VERSION`.
- New ABI entries for `tvlNative`, `totalVolumeNative`, `tvlByToken`,
  `totalVolumeByToken` and `owner`.
- MIT `LICENSE` file.

### Changed
- `createDealHash` now mixes in the `MINI_DEAL_HASH_VERSION` constant so the
  hash format can be versioned.
- `readError` in `src/app/page.tsx` is now documented and no longer masks
  real errors with the escrow address check.

## [0.1.0] - Initial release

- First public deployment of the MiniMarket Escrow contract on Celo mainnet.
- Next.js frontend with MiniPay wallet integration.
- TypeScript SDK wrapping the contract ABI and helpers.

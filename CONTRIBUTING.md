# Contributing to MiniMarket Escrow

Thanks for your interest in improving MiniMarket Escrow! This document
describes how to set up the project locally, the coding standards we follow,
and the workflow for opening pull requests.

## Development setup

1. Install [Node.js](https://nodejs.org) 20 or later and [pnpm](https://pnpm.io).
2. Clone the repository and install dependencies:

   ```bash
   pnpm install
   ```

3. Copy `.env.example` to `.env.local` and fill in the values for your target
   network (Celo mainnet or Celo Sepolia).

4. Run the development server:

   ```bash
   pnpm dev
   ```

5. Run the test suite and linter before opening a pull request:

   ```bash
   pnpm lint
   pnpm test
   ```

## Coding standards

- **Solidity** — follow the [Solidity style guide](https://docs.soliditylang.org/en/latest/style-guide.html).
  All public and external functions must have complete NatSpec documentation.
- **TypeScript** — follow the existing ESLint and Prettier configuration. All
  exported helpers, constants and types must have JSDoc comments.
- **Commits** — use [Conventional Commits](https://www.conventionalcommits.org/)
  (e.g. `feat(sdk): add readEscrow helper`, `fix(frontend): handle empty
  amount input`).

## Pull request workflow

1. Fork the repository and create a topic branch off `main`.
2. Make focused commits with clear messages.
3. Push your branch and open a pull request describing the change and the
   motivation.
4. Address review feedback by pushing additional commits; avoid force-pushing
   once a review has started.

## Reporting issues

Please use GitHub Issues to report bugs or request features. Include as much
context as possible: reproduction steps, expected vs. actual behavior, and
relevant logs or transaction hashes.

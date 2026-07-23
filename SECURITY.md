# Security Policy

## Supported versions

The latest minor version of MiniMarket Escrow receives security updates.
Older versions are not patched; please upgrade to the latest release.

## Reporting a vulnerability

Please **do not** open a public GitHub issue for security vulnerabilities.

Instead, email security reports to the maintainers (see the repository
README for the current contact address). Include:

- A clear description of the issue and its impact.
- Reproduction steps, including any contract addresses, transaction hashes
  or scripts.
- Your assessment of the severity and any suggested fixes.

We will acknowledge receipt within 3 business days and aim to publish a fix
within 30 days for confirmed critical issues.

## Disclosure timeline

1. Reporter submits a vulnerability via the private channel above.
2. Maintainers triage and confirm the issue.
3. A patch is developed in a private fork and reviewed.
4. A coordinated release is published with full disclosure notes.

## Scope

The following are in scope:

- The `MiniMarketEscrow` Solidity contract.
- The TypeScript SDK in `src/lib/minimarket-sdk.ts`.
- The Next.js frontend in `src/app`.

Out of scope: third-party dependencies (please report upstream), phishing
sites impersonating the project, and user-side key management issues.

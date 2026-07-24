# Governance

This document describes how decisions are made for the **MiniMarket Escrow**
project.

## Principles

1. **Transparency** — Decisions and their rationale are recorded in public
   (issues, PRs, discussions).
2. **Reversibility** — Prefer changes that can be rolled back. The contract
   is intentionally non-upgradeable so a buggy release cannot silently
   change behavior.
3. **Minimalism** — Smaller surface area is easier to audit. New features
   must justify their complexity.
4. **User-first** — Changes that improve safety, clarity, or cost for end
   users take priority over internal convenience.

## Roles

| Role         | Responsibilities                                       |
| ------------ | ------------------------------------------------------ |
| Maintainer   | Merge PRs, cut releases, manage security disclosures   |
| Contributor  | Open issues, submit PRs, review others' work           |
| Reviewer     | Approve or request changes on PRs                      |
| Arbiter      | Resolve on-chain disputes (operational, not governance)|

## Decision Process

### Day-to-Day

- **Bug fixes and docs**: One approving review from a maintainer is enough.
- **New SDK helpers**: One approving review; must include tests and JSDoc.
- **Contract changes**: **Two** approving reviews from maintainers, plus a
  passing test suite and a security checklist (see
  [`SECURITY.md`](./SECURITY.md)).

### Breaking Changes

Breaking changes to the contract ABI or SDK public API require:

1. A written proposal (GitHub issue with the `proposal` label).
2. A 7-day public comment period.
3. Approval from at least two maintainers.
4. A migration plan documented in [`CHANGELOG.md`](./CHANGELOG.md) and
   [`ROADMAP.md`](./ROADMAP.md).

### Security Disclosures

Handled exclusively via the process in [`SECURITY.md`](./SECURITY.md). Do
**not** discuss suspected vulnerabilities in public issues or PRs.

## Releases

- We follow [Semantic Versioning](https://semver.org/).
- Releases are tagged (`vX.Y.Z`) and published with notes in
  [`CHANGELOG.md`](./CHANGELOG.md).
- A release is cut by a maintainer after the relevant PRs have landed on
  `main`.

## Conflict of Interest

- Maintainers must recuse themselves from reviewing PRs in which they have a
  material interest.
- Sponsored work must be disclosed in the PR description.

## Amending This Document

Changes to this document follow the same process as breaking changes (see
above). Suggestions are welcome via PR.

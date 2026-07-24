# Release Process

This document describes how to cut a release of **MiniMarket Escrow**.

## Versioning

We follow [Semantic Versioning](https://semver.org/):

- **MAJOR** — breaking changes to the contract ABI or SDK public API.
- **MINOR** — backward-compatible feature additions.
- **PATCH** — bug fixes and documentation updates.

## Pre-Release Checklist

- [ ] All PRs intended for the release are merged.
- [ ] `forge test -vvv` passes on `main`.
- [ ] `forge coverage` is at or above the target.
- [ ] `pnpm tsc --noEmit` passes.
- [ ] `pnpm lint` passes.
- [ ] `CHANGELOG.md` is updated with the new version.
- [ ] `AUDIT.md` checklist is reviewed and signed off.
- [ ] No outstanding security disclosures (or they are appropriately
      handled).

## Cutting a Release

### 1. Update the Changelog

Move items from the `Unreleased` section to a new versioned section in
[`CHANGELOG.md`](./CHANGELOG.md):

```markdown
## [1.2.0] - 2026-07-24

### Added
- New SDK helper `formatEscrowAmount`.

### Changed
- Improved error messages in `readError`.

### Fixed
- Off-by-one in dispute window calculation.
```

### 2. Tag the Release

```bash
git checkout main
git pull
git tag -a v1.2.0 -m "Release v1.2.0"
git push origin v1.2.0
```

### 3. Create a GitHub Release

On GitHub:

1. Go to Releases → Draft a new release.
2. Choose the tag you just pushed.
3. Title: `v1.2.0`.
4. Body: copy the relevant section from `CHANGELOG.md`.
5. Attach any build artifacts (e.g. the verified contract source).
6. Publish.

### 4. Deploy (if applicable)

If the release includes contract changes:

1. Follow [`DEPLOYMENT.md`](./DEPLOYMENT.md).
2. Verify the new contract on the block explorer.
3. Update the frontend env vars to point at the new address.
4. Announce the new address in the release notes.

### 5. Announce

- Post in the community channels listed in [`SUPPORT.md`](./SUPPORT.md).
- Update the README if the public API changed.

## Hotfix Releases

For urgent fixes:

1. Branch from the affected tag: `git checkout -b hotfix/v1.2.1 v1.2.0`.
2. Apply the fix.
3. Update `CHANGELOG.md` with a `Fixed` entry.
4. Tag and release as above.
5. Merge back into `main`.

## Deprecation Policy

- Deprecated APIs are marked in JSDoc / NatSpec with `@deprecated`.
- Deprecated APIs are removed in the next MAJOR release.
- A deprecation is announced in `CHANGELOG.md` at least one MINOR release
  before removal.

## Post-Release

- [ ] Monitor error rates and gas usage.
- [ ] Triage any new issues filed against the release.
- [ ] Plan the next iteration (see [`ROADMAP.md`](./ROADMAP.md)).

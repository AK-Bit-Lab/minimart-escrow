# Incident Response

This document describes how to respond to incidents affecting the
**MiniMarketEscrow** contract or its integrations.

## Severity Levels

| Level | Definition                                              | Response Time |
| ----- | ------------------------------------------------------- | ------------- |
| SEV-1 | Loss of funds, contract exploit, or full outage         | Immediate     |
| SEV-2 | Partial outage, degraded UX, or suspected vulnerability | < 1 hour      |
| SEV-3 | Minor bug, documentation issue, or non-urgent question   | < 1 business day |

## On-Call

- The on-call rotation is managed in the team's internal tool.
- The on-call engineer has access to:
  - The owner key (or multisig)
  - The arbiter key (or multisig)
  - The monitoring dashboards
  - The incident channel

## Playbook

### SEV-1: Suspected Exploit

1. **Pause the contract** (owner only):
   ```bash
   cast send $ESCROW_ADDRESS "pause()" \
     --rpc-url $CELO_MAINNET_RPC \
     --private-key $OWNER_KEY
   ```
2. **Notify** the team in the incident channel.
3. **Assess** the scope:
   - Which escrows are affected?
   - How much value is at risk?
   - Is the attacker still active?
4. **Communicate** publicly (Twitter, Discord) with a brief, factual
   statement.
5. **Investigate** root cause.
6. **Plan remediation** — typically a new contract deployment.
7. **Post-mortem** within 5 business days.

### SEV-1: Compromised Owner Key

1. **Do not pause** — pausing requires the (compromised) owner key.
2. **Deploy a recovery contract** that can migrate funds to a new
   escrow instance (if pre-planned).
3. **Coordinate with the new owner** (e.g. a fresh multisig) to take
   over.
4. **Communicate** with users about the migration.
5. **Post-mortem** including how the key was compromised.

### SEV-1: Compromised Arbiter Key

1. **Owner updates the arbiter** to a safe address:
   ```bash
   cast send $ESCROW_ADDRESS "setArbiter(address)" $NEW_ARBITER \
     --rpc-url $CELO_MAINNET_RPC \
     --private-key $OWNER_KEY
   ```
2. **Investigate** any disputes resolved by the compromised key.
3. **Communicate** with affected users.
4. **Post-mortem**.

### SEV-2: Stuck Transactions

1. Identify the stuck tx (hash, from, to, nonce).
2. Use the wallet's "speed up" or "cancel" feature.
3. If the wallet is unavailable, use `cast`:
   ```bash
   cast send --rpc-url $CELO_MAINNET_RPC \
     --private-key $USER_KEY \
     --nonce <stuck-nonce> \
     --gas-price <higher> \
     0x0000000000000000000000000000000000000000 \
     0x
   ```

### SEV-2: RPC Outage

1. Switch the frontend to a backup RPC.
2. Notify users via the status page.
3. Coordinate with the RPC provider.

### SEV-3: Bug Report

1. Triage in the issue tracker.
2. Label appropriately (`bug`, `security`, `docs`, etc.).
3. Assign to a maintainer.
4. Fix in a PR following [`CONTRIBUTING.md`](./CONTRIBUTING.md).

## Communication Templates

### Initial Notice (SEV-1)

> We are investigating an issue affecting [scope]. User funds are safe.
> We will provide an update within [timeframe].

### Update

> Update: [what we know]. Next update in [timeframe].

### Resolution

> Resolved: [what happened]. Post-mortem will be published at [link].

## Post-Mortem Template

```markdown
# Post-Mortem: [Title]

**Date**: YYYY-MM-DD
**Severity**: SEV-X
**Status**: Resolved / Ongoing

## Summary
One-paragraph summary of what happened.

## Timeline
- HH:MM — Event
- HH:MM — Detection
- HH:MM — Mitigation
- HH:MM — Resolution

## Root Cause
What caused the incident.

## Impact
What was affected and to what extent.

## What Went Well
- ...

## What Went Wrong
- ...

## Action Items
- [ ] ...
- [ ] ...
```

## Prevention

- Regular drills (at least once per quarter).
- Tabletop exercises for SEV-1 scenarios.
- Review and update this document after every incident.

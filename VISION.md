# Family Vault — Vision

Status: Owner-approved for R1 planning (2026-12-19). Later-release details still require their own specifications.

## Purpose

Family Vault helps individuals organise important financial and non-financial information so that they, and eventually people they authorise, can find it when needed. The original motivation is continuity for family and trusted people. The first release is deliberately a small personal-records tool, not a secure shared vault.

## People and outcomes

- Initial audience: family, friends, and trusted contacts using desktop, laptop, or mobile browsers.
- A person can maintain their own information without giving the application developer custody of it.
- In later releases, an owner can grant multiple trusted people read-only access to the owner's current vault. This is not part of R1.
- A person can own one vault and, later, separately view vaults shared with them. There is no collaborative editing or separate shared household vault in the planned initial releases.

## Product principles

1. Simplicity over unnecessary functionality.
2. Privacy and security by design, with honest disclosure of the limits of each release.
3. The user owns and controls portable data.
4. No central application database in the initial architecture.
5. Incremental releases, validated one at a time.
6. A versioned logical data model from R1, without building future-release features early.
7. Near-zero infrastructure cost and understandable, maintainable implementation.

## What success means

For R1, a user can create, inspect, change, and delete bank-account and loan records; save them to a local file; later retrieve them; and download a printable PDF. The application clearly states that the file and PDF are readable by anyone who obtains them. Success does not mean R1 is appropriate for storing secrets or that future sharing has already been solved.

For the longer-term product, successful evolution preserves data portability, keeps sensitive processing in the browser, introduces encryption before cloud storage, and makes owner-authorised read-only access usable without copying the owner's vault into a recipient-owned editable vault.

## Non-goals and boundaries

- No native mobile application initially.
- No application server or central database in the initial architecture.
- No developer access to users' personal records.
- No collection of passwords, PINs, CVVs, or internet-banking credentials.
- No automatic emergency-triggered access in the initial releases.
- No section-level sharing or collaborative editing in the planned initial releases.
- No claim that open-access, plaintext R1 is a secure vault.

## Authority and change control

[PROJECT_CONTEXT.md](./PROJECT_CONTEXT.md) is the source for confirmed product decisions and the nine-release sequence. [ROADMAP.md](./ROADMAP.md) reproduces that scope; [PRD.md](./PRD.md) assigns requirement IDs; [DECISIONS.md](./DECISIONS.md) separates settled decisions from proposals and open questions. Changes to release scope require an explicit owner decision.

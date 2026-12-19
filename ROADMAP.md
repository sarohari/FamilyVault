# Family Vault — Nine-Release Roadmap

Status: Owner-approved transcription of the confirmed nine-release roadmap (2026-12-19).

This is the release scope from [PROJECT_CONTEXT.md](./PROJECT_CONTEXT.md), preserved in its original order. Release headings and bullets below are scope commitments, not a statement that implementation or technical validation has occurred. A later feature may influence R1 data-format design but must not be implemented in R1.

## R1 — Personal Records MVP

- No user ID, Gmail ID or password.
- Open access.
- Bank accounts and loans categories.
- Create, view, modify and delete records.
- Generate printable PDF and download.
- Store and retrieve data using a local file on the device.
- Versioned data format designed for future releases.

## R2 — Google Registration and Login

- Sign in using Google account.
- Create individual vault identity.
- Retain R1 features.
- Initially continue supporting local file storage.

## R3 — Encryption and Secure Vault

- Master password.
- Local encryption and decryption.
- Secure key management.
- Recovery mechanism.
- Encrypted local file import/export.

## R4 — Google Drive Storage and Synchronisation

- Save encrypted vault data in the user's Google Drive.
- Load vault from Drive.
- Multi-device access.
- Conflict detection and handling.
- Local encrypted backup/export.

## R5 — Additional Financial Categories

- Investments.
- Shares and mutual funds.
- Fixed and recurring deposits.
- Insurance.
- Credit cards.
- Other loans and liabilities.
- Improved financial summaries and PDFs.

## R6 — Non-financial Information and Documents

- Properties and other assets.
- Personal and identity documents.
- Important contacts.
- Legal documents and wills.
- Emergency instructions.
- Encrypted document attachments.
- Expanded PDF generation.

## R7 — Trusted People and Invitations

- Invite trusted people using Google accounts.
- Accept/reject invitations.
- Manage invited users.
- Secure sharing-key establishment.
- Grant and revoke access.
- Introduce Shared with Me workspace.

## R8 — Read-only Shared Vault Access

- Trusted people can read the entire owner's vault.
- Read directly from the owner's Google Drive.
- No duplicate vault for recipients.
- Owner can continue editing.
- Updates become available to authorised viewers.
- Separate My Vault and Shared with Me workspaces.
- A user can own their own vault and view other people's vaults.

## R9 — Advanced Security and Convenience

- Improved recovery and device management.
- Key rotation and stronger revocation.
- Encrypted version history and backup restoration.
- Improved mobile experience and PWA capabilities.
- Security audit and production hardening.
- Future emergency-access capabilities.

## Release gates

Each release needs an approved specification, technical validation proportional to its risks, acceptance tests, and a review of the documentation before implementation of the next release. In particular, Google login does not imply encryption; client-side encryption and recovery must be validated before encrypted cloud storage; sharing-key and revocation design must be validated before trusted-person access. These gates sequence the roadmap; they do not add features to any release.

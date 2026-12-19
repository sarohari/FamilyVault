# Family Vault — Product Requirements

Status: Approved for R1 implementation planning (2026-12-19). Later-release detail remains subject to each release's specification.

## Scope and authority

This document expresses product-level requirements and boundaries. [PROJECT_CONTEXT.md](./PROJECT_CONTEXT.md) controls confirmed scope; [ROADMAP.md](./ROADMAP.md) preserves the nine-release allocation. The approved [R1 specification](./docs/superpowers/specs/2026-12-19-r1-design.md) supplies R1 behavior and acceptance criteria; [ARCHITECTURE.md](./ARCHITECTURE.md) records technical direction and future compatibility gates. Requirement IDs support traceability; they do not add features.

## Product-wide requirements

| ID | Requirement | Earliest release |
| --- | --- | --- |
| P-01 | An individual owns and controls one Family Vault; no separate collaborative household vault. | R2 identity; R1 remains open-access |
| P-02 | Users can export portable data; logical data must be independent of storage provider. | R1 |
| P-03 | Processing of personal records occurs in the user's browser; the developer does not receive or store those records. | R1 |
| P-04 | Interface is usable in desktop, laptop, and mobile browsers, with simple forms and navigation. | R1 |
| P-05 | No collection of passwords, PINs, CVVs, or internet-banking credentials. | R1 |
| P-06 | No analytics, session recording, or telemetry containing personal information. | R1 |
| P-07 | Owner alone can edit; trusted people may later read the whole current vault after authorisation. | R7–R8 |
| P-08 | My Vault and Shared with Me remain separate areas once sharing exists. | R7–R8 |
| P-09 | Infrastructure remains near zero cost unless the owner approves paid services. | All releases |
| P-10 | Each release has explicit scope, acceptance criteria, validation, and updated documentation. | All releases |

## R1 requirements — complete scope

| ID | Requirement | Acceptance anchor |
| --- | --- | --- |
| R1-01 | No user ID, Gmail ID, or password; open access. | No sign-in or authentication required to use R1. |
| R1-02 | Bank-account and loan categories. | User can access both categories. |
| R1-03 | Create, view, modify, and delete records in both categories. | Each operation works for both categories. |
| R1-04 | Generate a printable PDF and download it. | PDF can be generated from the current vault and downloaded. |
| R1-05 | Store and retrieve vault data in a local file on the device. | User can save a file and later open it to restore the records. |
| R1-06 | Versioned format designed for later releases. | Export declares a schema version; supported files can be validated and loaded. |
| R1-07 | Disclose plaintext sensitivity and protect unsaved committed edits and form drafts. | Warnings and explicit save/discard choices appear at relevant form, save/export, vault-replacement, and leave points. |

R1-07 elaborates the security and UX constraints in [PROJECT_CONTEXT.md](./PROJECT_CONTEXT.md); it does not introduce authentication or encryption. The bank/loan field lists, optional nominee name and loan start date, full bank-account and loan numbers, INR-only decimal-string amounts, complete PDF field inclusion, and import replacement are owner-approved in the [R1 specification](./docs/superpowers/specs/2026-12-19-r1-design.md). Remaining technology and browser validation is tracked in [DECISIONS.md](./DECISIONS.md).

## Explicit R1 exclusions

Google identity, registration, master password, encryption, Google Drive, cross-device synchronisation, conflict resolution, additional financial categories, non-financial records, attachments, invitations, sharing, read-only recipient access, version history, PWA/offline installation, and emergency access are not R1 features. They belong to later releases as allocated in [ROADMAP.md](./ROADMAP.md).

## Quality and release acceptance

- R1 must not silently lose edited records during ordinary in-app actions; saving and unsaved state must be understandable.
- Invalid or unsupported local files must not overwrite the open vault without a clear error.
- The PDF must be printable and readable, with the sensitive-information warning before export.
- Data-format tests should cover valid, malformed, unsupported-version, and round-trip files.
- Browser validation must cover the core file and PDF flows in current stable Chrome and Safari on macOS, Chrome on Android, and Safari on iPhone; record exact tested versions and device models as specified in [DECISIONS.md](./DECISIONS.md).
- No production-use claim for sensitive information before independent security review, as required by [PROJECT_CONTEXT.md](./PROJECT_CONTEXT.md).

## Future product constraints, not R1 implementation tasks

R2 adds Google identity while retaining local files. R3 adds local encryption, key management, and recovery. R4 adds encrypted Drive storage and sync. R5–R6 expand categories and documents. R7 establishes invitations and sharing keys; R8 adds owner-vault read-only access without recipient copies; R9 strengthens security and convenience. Their detailed requirements need separate release specifications before implementation.

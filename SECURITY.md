# Family Vault — Security and Privacy Boundaries

Status: Owner-approved R1 security and privacy boundaries for planning (2026-12-19). This is not a security certification or approval for production-sensitive use.

## Core promises and prohibitions

- The application developer must not receive or store users' personal records. Sensitive record processing stays in the user's browser.
- No analytics, session recording, or telemetry containing personal information.
- Do not collect passwords, PINs, CVVs, or internet-banking credentials, including in free-text guidance.
- Use minimum necessary permissions for future Google APIs.
- Never store master passwords or plaintext encryption keys in persistent browser storage when those features arrive.
- Obtain independent security review before production use with sensitive information.

## R1 security reality

R1 is open-access: no application authentication and no encryption. A downloaded JSON vault file and a PDF report are **readable plaintext**. Anyone with access to those files, the open browser session, or the device may read the information. R1 cannot promise confidentiality against other people with device or file access. Google sign-in, master password, encrypted file, Drive storage, and sharing are outside R1.

The owner has chosen to allow full bank-account and loan numbers in R1 so records can be complete. That choice increases the sensitivity of the plaintext file and PDF; storing an export in a protected location is the user's responsibility and does not make the R1 application or its exports encrypted or inherently secure. The PDF currently includes all stored R1 fields, subject to layout review.

The UI must state these limitations plainly when the user starts using the vault and before saving or exporting sensitive data. The proposed warning is: **“This release does not encrypt your information. Vault files and PDFs can be read by anyone who has them. Do not enter passwords, PINs, CVVs, or banking login details. Store exported files securely.”** Copy is subject to owner review and usability testing.

## R1 threat-informed requirements

| Threat or failure | Required R1 response |
| --- | --- |
| Plaintext file/PDF disclosed after download or print | Warn before output; avoid any “secure” claim. User controls storage and disposal. |
| Malformed or hostile local JSON | Parse and validate with size/resource limits chosen before implementation; never execute file content; leave current vault intact on failure. |
| Accidental data loss on navigation, reload, or replacing an open vault | Track unsaved changes and warn; do not describe a PDF as a saved vault. |
| Sensitive records leak through logging or telemetry | Do not log record contents to remote services or include them in analytics/session recording. |
| Stale exported copies remain | Explain that saving a new snapshot does not remove old downloads or printed copies. |
| Static-site dependency or deployment compromise | Review dependencies and deployment controls before production use; hosting a static app does not itself guarantee integrity. |

R1 should avoid persistent browser copies of the vault unless a separately reviewed requirement demands them. Browser memory, downloads, print spools, operating-system backups, and browser-managed history/caches have different retention properties; the app must not claim control over all of them.

## Future security gates

- **R2:** Google login identifies a user; it does not encrypt their vault or protect an R1 plaintext file.
- **R3:** Validate browser-side encryption/decryption, Argon2id parameters, key handling, recovery, file format, and loss scenarios before implementation. Password and recovery choices need an explicit security design.
- **R4:** Store only ciphertext in Google Drive; validate permissions, conflict handling, and backup/restore. Cloud storage must not precede client-side encryption.
- **R7–R8:** Independently review sharing-key establishment, owner/recipient access, revocation limits, Drive access, and the read-only whole-vault model. Never share master passwords or create recipient-owned editable copies.
- **R9:** Key rotation, stronger revocation, device controls, encrypted history, and security hardening are future work, not claims about earlier releases.

## Review and incidents

Security-sensitive design changes require an explicit entry in [DECISIONS.md](./DECISIONS.md), tests or validation evidence, and owner review. Any discovered data exposure or format weakness should be documented and prioritised before expanding storage or sharing. [PROJECT_CONTEXT.md](./PROJECT_CONTEXT.md) remains the source for confirmed security constraints.

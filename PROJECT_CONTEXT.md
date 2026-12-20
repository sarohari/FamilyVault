# Family Vault — Project Handover

## 1. Product Overview

We are building a personal information vault primarily intended to help individuals and families maintain important financial and non-financial information in an organised, accessible and secure manner.

The original motivation is to ensure that trusted family members or other authorised people can access critical information when needed.

The product will evolve incrementally across nine releases.

The application should be simple to use, privacy-focused, portable and designed for future expansion.

## 2. Product Principles

1. Simplicity over unnecessary functionality.
2. Privacy and security by design.
3. User owns and controls their data.
4. No dependency on a central application database in the initial architecture.
5. Data should remain portable across devices and storage providers.
6. Build incrementally, validating each release.
7. Avoid implementing future features prematurely.
8. Design the underlying data model for the long-term product from Release 1.

## 3. Release Roadmap

### R1 — Personal Records MVP
- No user ID, Gmail ID or password.
- Open access.
- Bank accounts and loans categories.
- Create, view, modify and delete records.
- Generate printable PDF and download.
- Store and retrieve data using a local file on the device.
- Versioned data format designed for future releases.

### R2 — Google Registration and Login
- Sign in using Google account.
- Create individual vault identity.
- Retain R1 features.
- Initially continue supporting local file storage.

### R3 — Encryption and Secure Vault
- Master password.
- Local encryption and decryption.
- Secure key management.
- Recovery mechanism.
- Encrypted local file import/export.

### R4 — Google Drive Storage and Synchronisation
- Save encrypted vault data in the user's Google Drive.
- Load vault from Drive.
- Multi-device access.
- Conflict detection and handling.
- Local encrypted backup/export.

### R5 — Additional Financial Categories
- Investments.
- Shares and mutual funds.
- Fixed and recurring deposits.
- Insurance.
- Credit cards.
- Other loans and liabilities.
- Improved financial summaries and PDFs.

### R6 — Non-financial Information and Documents
- Properties and other assets.
- Personal and identity documents.
- Important contacts.
- Legal documents and wills.
- Emergency instructions.
- Encrypted document attachments.
- Expanded PDF generation.

### R7 — Trusted People and Invitations
- Invite trusted people using Google accounts.
- Accept/reject invitations.
- Manage invited users.
- Secure sharing-key establishment.
- Grant and revoke access.
- Introduce Shared with Me workspace.

### R8 — Read-only Shared Vault Access
- Trusted people can read the entire owner's vault.
- Read directly from the owner's Google Drive.
- No duplicate vault for recipients.
- Owner can continue editing.
- Updates become available to authorised viewers.
- Separate My Vault and Shared with Me workspaces.
- A user can own their own vault and view other people's vaults.

### R9 — Advanced Security and Convenience
- Improved recovery and device management.
- Key rotation and stronger revocation.
- Encrypted version history and backup restoration.
- Improved mobile experience and PWA capabilities.
- Security audit and production hardening.
- Future emergency-access capabilities.

## 4. Initial Architecture Direction

Preferred approach:

- Static web application.
- React and TypeScript.
- Vite.
- Tailwind CSS.
- GitHub Pages for hosting (owner changed the earlier GitLab preference on 2026-12-20).
- GitHub repository and Actions for CI/CD.
- Browser-based data processing.
- Local file storage in R1.
- Google Identity Services in R2.
- Google Drive API in R4.
- Web Crypto API for encryption.
- Argon2id for password-based key derivation.
- Reviewed public-key cryptography for future sharing.

No conventional application backend or central database is planned for the initial releases.

These are architectural preferences, not permission to skip technical validation.

## 5. Important Architecture Principles

### Data format
- Use a versioned, portable vault data format.
- JSON-based logical data structure.
- Stable unique identifiers for records.
- Created and updated timestamps.
- Explicit schema versioning and migration support.
- Keep data independent of its storage mechanism.

### Storage
- R1: Local file on the user's device.
- R2/R3: Continue supporting local files.
- R4: Encrypted Google Drive storage.
- Future: Keep storage provider replaceable.

### Security
- R1 has no application authentication or encryption.
- Clearly communicate that R1 files and PDFs contain readable sensitive information.
- From R3 onward, encryption happens locally before cloud storage.
- Never store master passwords or plaintext encryption keys in persistent browser storage.
- Do not share master passwords with trusted people.
- Design for secure sharing and revocation in later releases.

### Sharing
- Single-owner vault model.
- Trusted people receive read-only access to the entire vault.
- Owner retains editing and administration rights.
- Each recipient has their own Google account and encryption credentials.
- My Vault and Shared with Me are separate application areas.
- Sharing must not create independent editable copies of the owner's vault.

## 6. Development Approach

We intend to use Specification-Driven Development (SDD) and the Superpowers framework.

The intended workflow is:

1. Product specification.
2. Requirements clarification.
3. Architecture and design.
4. Implementation planning.
5. Small, incremental implementation tasks.
6. Testing and validation.
7. Review and documentation updates.

Use the actual installed Superpowers skills and workflow conventions. Do not invent framework commands or claim that a workflow has been followed if it has not.

## 7. Current Project Status

- Product concept established.
- Nine-release roadmap established.
- Initial architecture direction established.
- No application implementation started.
- Detailed specifications and technical decisions still need to be prepared.

## 8. Immediate Objective

Start by establishing the project documentation and development workflow.

Do not immediately start coding the application.

First:
1. Inspect the development environment.
2. Confirm the available Superpowers framework and relevant skills.
3. Establish the project documentation structure.
4. Prepare the foundational product and architecture documents.
5. Prepare the detailed R1 specification.
6. Identify unresolved decisions and assumptions.
7. Obtain approval before implementation.

The immediate goal is a well-specified R1 ready for implementation, without prematurely over-engineering future releases.

## 9. Confirmed Product Decisions

- Initial target users: Family, friends and trusted contacts.
- Supported devices: Desktop, laptop and mobile browsers.
- Each registered user owns one Family Vault.
- Only the owner can create, modify or delete records in their vault.
- Multiple trusted people can receive read-only access.
- Trusted people can access the entire vault whenever they want after authorisation.
- No separate shared household vault or collaborative editing.
- No section-level sharing in the planned initial releases.
- My Vault and Shared with Me must be separate workspaces.
- Trusted people must access the same current vault stored in the owner's Google Drive.
- No automatic emergency-triggered access in the initial releases.
- No native mobile application initially.

## 10. Hosting and Cost Constraints

- Use GitHub Pages for static hosting (owner-approved change on 2026-12-20).
- Avoid application servers and central databases.
- Keep infrastructure costs as close to zero as possible.
- Prefer free and open-source libraries.
- Users should consume their own Google Drive storage.
- Introduce paid services only after explicit approval.

## 11. Security and Privacy Constraints

- The application developer must not receive or store users' personal records.
- All sensitive data processing must happen inside the user's browser.
- No analytics, session recording or telemetry containing personal information.
- No passwords, PINs, CVVs or internet banking credentials should be collected.
- R1 local files and PDF exports are unencrypted; communicate this clearly.
- Cloud storage must not be introduced before client-side encryption is implemented.
- Google login and vault encryption must remain logically separate.
- Use minimum necessary Google Drive permissions.
- Provide portable backups and documented recovery mechanisms.
- Validate the encryption and sharing architecture before implementation.
- Obtain independent security review before production use with sensitive information.

## 12. User Experience Principles

- Simple and intuitive for non-technical users.
- Minimal registration and onboarding steps.
- Responsive desktop and mobile interface.
- Consistent forms and navigation across information categories.
- Clear save, import and export functionality.
- Warn users about unsaved changes.
- Professional, readable PDF reports.
- Minimise repeated master password entry in future releases without weakening security.

## 13. Development Constraints

- The project owner is an experienced IT professional but is still learning modern frontend development.
- Development will take place in VS Code on a MacBook, using Codex.
- Explain significant architecture and technology decisions before implementation.
- Provide step-by-step instructions for manual setup where necessary.
- Keep the codebase maintainable and understandable.
- Develop and validate one release at a time.
- Do not implement future-release functionality prematurely.
- Maintain a project decision log.
- Keep specifications, implementation and tests aligned.
- Do not introduce dependencies or architectural complexity without justification.

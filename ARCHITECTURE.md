# Family Vault — Architecture Direction

Status: Approved R1 architecture direction (2026-12-19), with the owner-approved GitHub Pages hosting change of 2026-12-20. R1 application implementation is underway; browser and deployment acceptance remain open.

## Context and constraints

The application should be a static web app with all personal-record processing in the browser, no conventional application backend, and no central application database in the initial releases. React, TypeScript, Vite, and Tailwind CSS were preferred in [PROJECT_CONTEXT.md](./PROJECT_CONTEXT.md) and are now installed for R1. The owner replaced the original GitLab hosting preference with GitHub Pages; the linked remote is `https://github.com/sarohari/FamilyVault.git`. Hosting cost should remain close to zero. A public pre-release site is deployed for device validation; [the browser matrix](./docs/validation/r1-browser-matrix.md) holds publication evidence and open R1 release gates.

## Approved R1 shape for planning

```text
User-selected local JSON file  →  browser import/validation  →  in-memory vault
                                                           ↕
                                                  bank/loan forms and lists
                                                           ↓
                                      download JSON file / download printable PDF
```

The browser is the R1 processing boundary. The user explicitly opens a local vault file and explicitly downloads a replacement file after edits. No R1 user account, cloud API, server-side record processing, encryption, or background synchronisation is introduced. Direct in-place overwrite of a selected file is not the cross-browser contract; browser capabilities may later allow conveniences only if they preserve the explicit file workflow. The detailed approved behavior is in the [R1 specification](./docs/superpowers/specs/2026-12-19-r1-design.md).

## Logical boundaries

1. **Vault model and validation:** storage-independent typed representation, schema-version check, record identity, and validation.
2. **Local-file adapter:** read a user-selected file and produce a downloadable JSON file. It must not define the logical model.
3. **Record workflows:** bank-account and loan create/view/modify/delete behavior, including unsaved-state handling.
4. **PDF projection:** render a printable representation from the current validated vault, without changing the data format.
5. **UI:** responsive navigation and forms. The UI must not become the sole holder of data-format or validation rules.

These are responsibility boundaries for design and testing, **not** a commitment to specific classes, directories, state libraries, or dependencies. Those belong in the later implementation plan. No generic plugin system or future-release service layer is required in R1.

## Data flow and failure behavior

- Import parses and validates a file before replacing the current in-memory vault. A failed import leaves the current vault unchanged.
- Editing changes the in-memory vault and marks it unsaved. An explicit save downloads a complete, versioned snapshot.
- A PDF is a read-only output from the current vault; exporting it does not mark data as saved.
- The app must distinguish an empty new vault from a restored file and must never claim an unsaved edit is safely stored on the device.
- The R1 persistence contract needs representative validation in current stable Chrome and Safari on macOS, Chrome on Android, and Safari on iPhone. Record exact browser/OS versions and device models when testing; device access is not yet verified.

## Evolution without premature implementation

| Release | Architectural change to validate then | R1 implication now / later decision gate |
| --- | --- | --- |
| R2 | Google identity while retaining local files. | No Gmail/user ID in R1 records; define account-to-vault association and local-file continuity in R2. Login does not imply encryption. |
| R3 | Browser-side encryption, key derivation, recovery, encrypted local files. | Keep logical serialization separate from file I/O; review Argon2id, authenticated encryption, recovery/loss paths, and plaintext migration in R3. No crypto placeholders now. |
| R4 | Encrypted Drive storage and multi-device conflict handling. | Keep the logical format storage-independent; review Drive scopes, ciphertext-only flow, conflict/retry behavior, and encrypted backup in R4. No Drive code now. |
| R5 | Additional financial categories and improved summaries/PDFs. | Retain stable R1 record IDs; specify new fields, calculations, reports, and any format migration in R5. No empty R5 arrays or calculations now. |
| R6 | Non-financial categories and encrypted attachments. | Specify attachment format, size, encryption, storage/export, and recovery in R6. No attachment placeholders now. |
| R7 | Invitations, sharing keys, access grants/revocation. | Preserve sole-owner editing; review recipient identity, key establishment, permissions, invitation lifecycle, and revocation limits in R7. |
| R8 | Read-only access to the owner's current Drive vault. | Preserve separate My Vault/Shared with Me and no recipient-owned editable copy; validate current-version access, read-only enforcement, updates, and revocation in R8. |
| R9 | Recovery/rotation/history, mobile/PWA, security hardening. | Define each mechanism and its migration/recovery effects in R9; do not claim R1 solves them. |

A future release must distinguish changes to the **logical vault schema**, an **encrypted file wrapper**, and **storage metadata**. A persisted-shape change needs an explicit versioned reader/migration and synthetic-fixture tests; never silently drop unknown fields or downgrade an unsupported version. R1 implements only its version-1 reader/writer. The later gates above are not settled implementation designs or R1 tasks; [ROADMAP.md](./ROADMAP.md) remains authoritative for release scope.

## Technical validation before implementation

- Confirm current Vite/React/TypeScript/Tailwind compatibility and supported browser targets before adopting application package versions; record hands-on checks in the later owner-reviewed plan.
- Verify GitHub Pages project-path assets, Actions build and HTTPS deployment against the confirmed repository; the hosting design and plan are in [the Pages design](./docs/superpowers/specs/2026-12-20-github-pages-design.md) and [its plan](./docs/superpowers/plans/2026-12-20-github-pages.md).
- Verify mobile-browser file import/download and PDF generation/printing on the C-33 test matrix in [DECISIONS.md](./DECISIONS.md); avoid depending on browser APIs unavailable on target devices.
- The first `pdfmake` check with bundled Roboto failed Latin glyph coverage and default long-note wrapping. A disposable Noto Sans/explicit-wrapping retry passed sampled Chrome download, content-integrity and native-render checks. C-45 approved that candidate; the R1 app now uses pinned `pdfmake@0.3.16` and local OFL Noto Sans font assets, loading the PDF engine only on export. Actual Chrome app downloads are recorded in [the browser matrix](./docs/validation/r1-browser-matrix.md), while Safari/mobile download/print verification remains an R1 release gate. Keep the PDF projection separate from the vault format and UI so a failed browser check can prompt a technology change without changing stored data. The [candidate evidence](./docs/validation/r1-pdfmake.md) and [official custom-font documentation](https://pdfmake.github.io/docs/fonts/custom-fonts-client-side/vfs/) describe the tested browser-font route.
- Review any proposed dependencies for necessity, maintenance, licence, bundle impact, and security.
- Before R3/R4/R7 work, separately validate encryption, recovery, Drive permissions, sharing-key establishment, and revocation. None is settled by this R1 design.

### Documentation-level stack check (2026-12-19)

This was the documentation-level stack check before scaffolding. The pinned R1 stack has since been installed, tested, built locally and deployed as a public pre-release preview; this is not R1 acceptance:

- [Vite's guide](https://vite.dev/guide/) includes a `react-ts` template and requires Node.js 20.19+ or 22.12+; the locally observed Node.js 26.4.0 exceeds those floors. Exact package versions and browser behavior remain to be tested.
- [Tailwind's Vite guide](https://tailwindcss.com/docs/installation/using-vite) documents the `@tailwindcss/vite` integration; do not assume older Tailwind configuration instructions apply.
- [Vite's TypeScript guide](https://vite.dev/guide/features) says its transform does not type-check. The eventual build/CI validation must include an explicit TypeScript check in addition to bundling.
- [Vite's GitHub Pages guide](https://vite.dev/guide/static-deploy.html) requires `base: '/FamilyVault/'` for this project site and an Actions build; [GitHub's Pages guidance](https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site) notes that even a private repository's Pages site is publicly accessible. The owner approved a public pre-release site; the verified workflow and publication are recorded in [the browser matrix](./docs/validation/r1-browser-matrix.md).

The original check was read-only, not a compatibility pass. Later R1 tests, local builds and Pages publication are recorded in [the browser matrix](./docs/validation/r1-browser-matrix.md); publication does not prove the remaining Safari/mobile/print checks.

## Validation gates and deferred decisions

See [DECISIONS.md](./DECISIONS.md) for the confirmed browser matrix, remaining PDF/dependency validation, UUID-generation validation, and later-release cryptography/Drive questions. The [R1 specification](./docs/superpowers/specs/2026-12-19-r1-design.md) remains the approved authority for R1 behavior; its [implementation plan](./docs/superpowers/plans/2026-12-19-r1-family-vault.md) was subsequently approved and is being executed in an isolated worktree.

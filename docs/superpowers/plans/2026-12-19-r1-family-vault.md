# Family Vault R1 Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build the approved open-access R1 app for bank-account and loan records, local JSON save/open, and printable PDF download.

**Architecture:** A static React/TypeScript browser app keeps one validated version-1 vault in memory. A strict logical codec is independent of local-file I/O, UI state, and the PDF projection; explicit user-selected files are the only persistent R1 record store.

**Tech Stack:** Preferred React, TypeScript, Vite, Tailwind CSS, GitLab Pages; Vitest and React Testing Library are proposed test dependencies; `pdfmake` is a conditional PDF candidate. Pin exact compatible versions only after validation. This plan proposes these dependencies for owner review; it does not authorise installation by itself.

**Spec:** [Approved R1 design](../specs/2026-12-19-r1-design.md); [data contract](../../../DATA_MODEL.md); [security boundaries](../../../SECURITY.md); [decisions and gates](../../../DECISIONS.md).

**Dependency rationale for owner review:** React/React DOM render the approved browser UI; Vite and TypeScript support the preferred static build; Tailwind is the preferred responsive styling tool; Vitest and React Testing Library provide focused domain/component tests; `pdfmake` is considered only after the first-task spike. Prefer built-in browser APIs and React state over extra storage, ID, date, state-management, routing, or validation libraries. Review exact package versions, licences, bundle impact, and maintenance before adoption; the proposed test dependencies are not already approved merely by appearing here.

## Global Constraints

- **Approval gate:** This plan must be reviewed and approved before application code, scaffolding, or dependency installation. Execution uses the installed Superpowers skills and an isolated worktree when appropriate; do not claim a commit, worktree, or remote without checking it.
- **Git baseline:** Earlier read-only evidence found `main` with no commits and documentation untracked; the current sandbox's `git` command fails with the documented `xcrun` path error, so execution must recheck status outside the sandbox before making any claim. Before creating an isolated worktree, review/stage only the approved documentation and this plan for an initial baseline commit; do not include unrelated files. No GitLab remote has been verified.
- **R1 scope:** No user ID, Gmail ID, password, authentication, encryption, cloud/Drive, attachments, sharing, or future-release categories. Only bank accounts, loans, CRUD, local JSON save/open, printable PDF download, and versioned format.
- **Plaintext:** Warn before entry and JSON/PDF export. Never invite passwords, PINs, CVVs, or banking login details. No record-content network traffic or personal-data telemetry; synthetic fixtures only.
- **Format:** `schemaVersion: 1`, UUID v4 `vaultId` and unique cross-category record IDs, canonical UTC millisecond `Z` metadata timestamps, date-only `YYYY-MM-DD` optional loan start date, strict unknown-field rejection, and non-destructive invalid/unsupported imports. Full bank and loan numbers are optional and preserved as strings.
- **Amounts/text:** INR only; optional non-negative amount strings with exactly two decimals and at most 15 integer digits; optional blank text omitted; required text non-whitespace; short text at most 200 Unicode code points and notes at most 10,000. Preserve accepted text and account/loan-number leading zeroes.
- **Size/files:** Reject imports over 5 MiB (5 × 1,048,576 bytes) before parsing. Reject a record commit whose serialized UTF-8 JSON would exceed that ceiling. Suggest `family-vault-YYYYMMDDTHHmmssZ.json` and `family-vault-report-YYYYMMDDTHHmmssZ.pdf` using UTC and no record data.
- **UX:** Category tabs, full-page add/edit forms, visible unsaved state. On phones, Save vault file stays visible; More contains New vault, Open vault file, Download PDF. Changed form drafts must be saved or explicitly discarded before leaving/exporting. A PDF reflects committed in-memory edits but never clears JSON unsaved state.
- **Save truth:** Say “Download started,” not “File saved.” Clear JSON unsaved state only after the user confirms the download appeared and no newer edit/draft exists. Browser leave/reload warning is best-effort.
- **PDF:** Portrait record cards, all R1 fields, long-content pagination, empty-vault messages, English/Latin text and INR glyph. Unsupported characters cause an actionable error, never silent replacement. C-45 permits the tested `pdfmake@0.3.16`/OFL Noto Sans/explicit-wrapping approach for Task 7; remaining browser checks gate R1 release.
- **Browser gate:** Record actual versions/device models for current stable Chrome and Safari on macOS, Chrome on Android, and Safari on iPhone. No paid testing service without owner approval. GitLab project URL and runner availability are not yet verified.

## Review Focus

The following failure-prone inputs are not licence to silently narrow the approved spec; each is pinned to a task below.

1. A vault just below the 5 MiB ceiling receives multibyte text that would make its UTF-8 export too large: reject the commit, not the eventual save (Task 4).
2. A changed form draft exists while the user opens a file, starts a new vault, or exports: require record save or explicit draft discard first (Tasks 5–6).
3. A JSON download is confirmed after a newer record edit: keep the vault unsaved (Task 5).
4. A malformed, future-version, or unknown-field file is opened over a populated vault: leave the old vault and dirty state intact (Tasks 3 and 5).
5. A PDF contains a long note or an unsupported non-Latin character: paginate faithfully or stop with a clear error, never clip/drop text (Tasks 1 and 7).

## Planned file map

| Responsibility | Planned files |
| --- | --- |
| Isolated PDF feasibility evidence | Throwaway `spikes/pdfmake-r1/` (removed before task completion); `docs/validation/r1-pdfmake.md` (synthetic evidence only) |
| App configuration and checks | `package.json`, lockfile, `vite.config.ts`, `tsconfig*.json`, `src/styles.css`, `index.html` |
| Vault contract and operations | `src/vault/model.ts`, `createVault.ts`, `errors.ts`, `codec.ts`, `records.ts`, focused `*.test.ts` neighbors |
| Local-file/session behavior | `src/files/localFiles.ts`, `src/app/session.ts`, focused tests |
| User interface | `src/App.tsx`, `src/ui/CategoryTabs.tsx`, `RecordList.tsx`, `RecordForm.tsx`, `FileActions.tsx`, `UnsavedDialog.tsx`, `src/App.test.tsx` |
| PDF projection | `src/pdf/report.ts`, `src/pdf/download.ts`, focused tests |
| Release evidence/deployment | `docs/validation/r1-browser-matrix.md`; GitLab Pages CI configuration only once project URL/runner facts are known |

File boundaries are plan proposals, not changes to the approved logical schema. Each task below should commit only its own reviewed files; do not stage unrelated user changes.

---

### Task 1: Conditional PDF candidate compatibility check

**Files:** Create temporary `spikes/pdfmake-r1/`; create `docs/validation/r1-pdfmake.md`; remove spike files before committing evidence.

**Interfaces:** Consumes synthetic version-1 bank/loan records and C-21/C-38 PDF requirements. Produces a pass/fail evidence report and, if passing, a pinned `pdfmake` version/font choice for Task 7. No production interface or application dependency is created here.

- [ ] **Step 1: Write the acceptance checklist** in the evidence report: all bank/loan fields, portrait cards, empty sections, long-note continuation, English/Latin + INR glyph, unsupported-character error, JSON independence, browser download, and print readability.
- [ ] **Step 2: Make a throwaway browser fixture** using synthetic records only; install the candidate in the isolated spike directory after plan/dependency approval, not in the app. Generate a populated, empty, long-note, and unsupported-character case.
- [ ] **Step 3: Run the fixture** on the confirmed browser matrix, record exact browser/OS/device versions and observed PDF pages/download/print results. If a mobile device is unavailable, record the gap; do not claim matrix completion.
- [ ] **Step 4: Gate the result:** if all required cases pass, record the chosen version/font and evidence; if any required case fails, stop PDF adoption and return to the owner/design decision before Task 7. Remove scratch code and commit only synthetic evidence (`git add docs/validation/r1-pdfmake.md && git commit -m "validate R1 PDF candidate"`).

### Task 2: Minimal app scaffold and empty-vault model

**Files:** Create `package.json`, lockfile, `vite.config.ts`, `tsconfig*.json`, `index.html`, `src/main.tsx`, `src/styles.css`, `src/vault/model.ts`, `src/vault/createVault.ts`, `src/vault/createVault.test.ts`.

**Interfaces:** Produce `VaultV1`, `BankAccount`, `Loan`, and `RecordMeta` types matching [DATA_MODEL.md](../../../DATA_MODEL.md), plus `BankAccountFields = Omit<BankAccount, keyof RecordMeta>` and `LoanFields = Omit<Loan, keyof RecordMeta>`; `createEmptyVault(id: string): VaultV1`; `newUuid(): string` using browser `crypto.randomUUID()`.

- [ ] **Step 1: Set up the minimal test runner** with the reviewed, pinned Vite/React/TypeScript and Vitest packages needed to run a focused test; create only configuration, an empty entry point, and the test file path. Record exact package versions and rationale. This is the approved execution phase, not a pre-approval action.
- [ ] **Step 2: Write failing tests** for `createEmptyVault(id)` returning `{schemaVersion: 1, vaultId: id, bankAccounts: [], loans: []}` and `newUuid()` returning canonical lowercase UUID v4 text. Run `npm test -- src/vault/createVault.test.ts` and observe the missing implementation failure.

```ts
expect(createEmptyVault('11111111-1111-4111-8111-111111111111')).toEqual({ schemaVersion: 1, vaultId: '11111111-1111-4111-8111-111111111111', bankAccounts: [], loans: [] });
expect(newUuid()).toMatch(/^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/);
```
- [ ] **Step 3: Implement the minimal model and empty-vault/UUID functions** and finish the Vite React/TypeScript scaffold with reviewed, pinned Tailwind and React Testing Library versions. No future fields or app features.
- [ ] **Step 4: Run** `npm test -- src/vault/createVault.test.ts`, `npx tsc -b`, and `npm run build`; expect all to pass. Commit only Task 2 files.

### Task 3: Strict version-1 JSON codec

**Files:** Create `src/vault/errors.ts`, `src/vault/codec.ts`, `src/vault/codec.test.ts`.

**Interfaces:** `src/vault/errors.ts` exports `VaultValidationError` (field path/code), `RecordValidationError` (field path/code), and `VaultSizeError`; `parseVaultJson(raw: string): VaultV1` throws `VaultValidationError`; `serializeVault(vault: VaultV1): string` writes canonical version-1 JSON. The codec does not read files or mutate session state.

- [ ] **Step 1: Write failing tests** for empty/populated round trips, unknown root/record fields, malformed/missing/unsupported version, duplicate IDs across categories, invalid UUID/timestamps/calendar date, invalid required/optional text, 200/10,000-code-point limits, and canonical INR strings including the 15-digit cap. Use synthetic values and verify accepted leading zeroes survive.

```ts
expect(parseVaultJson(serializeVault(syntheticVault))).toEqual(syntheticVault);
expect(() => parseVaultJson(JSON.stringify({ ...syntheticVault, extra: true }))).toThrow(VaultValidationError);
expect(() => parseVaultJson(JSON.stringify({ ...syntheticVault, schemaVersion: 2 }))).toThrow(VaultValidationError);
```
- [ ] **Step 2: Run** `npm test -- src/vault/codec.test.ts`; expect the new tests to fail before implementation.
- [ ] **Step 3: Implement the minimal strict parser/serializer** using the approved field contract; reject unknown version-1 fields and do not coerce imported JSON values. Keep byte-size checking in the file/record boundary, not inside the logical schema.
- [ ] **Step 4: Run** the focused test, typecheck, and build; expect pass. Commit the codec and tests only.

### Task 4: Record operations and 5 MiB write guard

**Files:** Create `src/vault/records.ts`, `src/vault/records.test.ts`.

**Interfaces:** Consume Task 2's `BankAccountFields` and `LoanFields` types (category fields without metadata). `createBankAccount(vault: VaultV1, fields: BankAccountFields, id: string, now: string): VaultV1`, `updateBankAccount(vault: VaultV1, id: string, fields: BankAccountFields, now: string): VaultV1`, `deleteBankAccount(vault: VaultV1, id: string): VaultV1`, and the same three signatures for `LoanFields` using `createLoan`/`updateLoan`/`deleteLoan`; throw `RecordValidationError` or `VaultSizeError` without mutating the input.

- [ ] **Step 1: Write failing tests** for add/view/edit/delete effects, immutable ID/`createdAt`, changed `updatedAt`, duplicate-ID rejection, optional-field omission, amount normalization (`12`→`"12.00"`, `12.5`→`"12.50"`), and errors that preserve the original vault. Include multibyte text at the exact serialized UTF-8 5 MiB boundary.

```ts
expect(updateBankAccount(vault, id, changedFields, laterUtc).bankAccounts[0].createdAt).toBe(vault.bankAccounts[0].createdAt);
expect(() => createBankAccount(nearLimitVault, oversizedMultibyteFields, nextId, laterUtc)).toThrow(VaultSizeError);
expect(nearLimitVault).toEqual(beforeAttempt);
```
- [ ] **Step 2: Run** `npm test -- src/vault/records.test.ts`; expect failure before implementation.
- [ ] **Step 3: Implement operations** with a single validation/serialization path shared with Task 3. Measure `TextEncoder().encode(serializeVault(next)).byteLength` before returning a changed vault; reject when above 5,242,880 bytes.
- [ ] **Step 4: Run** focused tests, typecheck, and build; expect pass. Commit the operations and tests only.

### Task 5: Local-file adapter and unsaved-session rules

**Files:** Create `src/files/localFiles.ts`, `src/files/localFiles.test.ts`, `src/app/session.ts`, `src/app/session.test.ts`.

**Interfaces:** `readVaultFile(file: File): Promise<VaultV1>` checks raw byte size before `parseVaultJson`; `startJsonDownload(vault: VaultV1, now: Date, revision: number): DownloadToken` initiates a Blob download and returns a token `{ id: string, revision: number, filename: string }`, where `id` uniquely identifies this attempt. A pure `transition(state: SessionState, action: SessionAction): SessionState` tracks `{ vault, revision, confirmedRevision, draftDirty, pendingDownload: DownloadToken | null }`; `isUnsaved(state)` is true when revisions differ or a draft is dirty. `SessionAction` includes `downloadStarted` and `downloadConfirmed` with the same token, plus record commit, draft change/discard, new-vault, and validated-file replacement actions. A new or opened vault invalidates any older pending token.

- [ ] **Step 1: Write failing file tests** for >5 MiB rejection before parse, malformed/unsupported input errors, timestamped non-PII suggested filename, and download content that round-trips. Write failing session tests for cancelled import/new, draft guard, best-effort leave warning state, “Download started,” confirmation of the current snapshot, confirmation after a newer edit/draft leaving unsaved state on, and a stale/duplicate confirmation that cannot confirm a different download.

```ts
await expect(readVaultFile(overLimitSyntheticFile)).rejects.toThrow(VaultSizeError);
expect(transition(newerEditState, { type: 'downloadConfirmed', revision: olderRevision }).confirmedRevision).toBeLessThan(newerEditState.revision);
```
- [ ] **Step 2: Run** `npm test -- src/files/localFiles.test.ts src/app/session.test.ts`; expect failure before implementation.
- [ ] **Step 3: Implement the file boundary and pure session transitions.** Match confirmation to the pending download token and snapshot revision; never treat an older, cancelled, blocked, or repeated confirmation as proof of a newer save. Never mutate the open session before full file validation and required user confirmation. Store records only in memory; no localStorage/IndexedDB.
- [ ] **Step 4: Run** focused tests, typecheck, and build; expect pass. Commit only Task 5 files.

### Task 6: R1 category workspace and full-page CRUD forms

**Files:** Create `src/App.tsx`, `src/App.test.tsx`, `src/ui/CategoryTabs.tsx`, `src/ui/RecordList.tsx`, `src/ui/RecordForm.tsx`, `src/ui/FileActions.tsx`, `src/ui/UnsavedDialog.tsx`; modify `src/styles.css`.

**Interfaces:** Consume Tasks 2–5 model/operations/session/file functions; expose the approved user actions through the UI. Do not embed schema validation or file parsing rules in components.

- [ ] **Step 1: Write failing component tests** for no sign-in, bank/loan tabs and empty states, full-page add/view/edit/delete for each category, required-field feedback that keeps form values, account/loan-number leading zeroes, draft save/discard before navigation/export, and the three-action New vault warning. Its Save vault file action downloads but leaves the old vault open until New vault is chosen again. Delete must show Confirm/Cancel; Cancel retains the record. Assert phone More contains fully labelled New vault/Open vault file/Download PDF while Save vault file remains visible.

```ts
expect(screen.getByRole('tab', { name: 'Bank accounts' })).toBeTruthy();
expect(screen.getByRole('tab', { name: 'Loans' })).toBeTruthy();
expect(screen.getByRole('button', { name: 'Save vault file' })).toBeTruthy();
```
- [ ] **Step 2: Run** `npm test -- src/App.test.tsx`; expect failure before implementation.
- [ ] **Step 3: Implement the smallest responsive UI** matching C-39–C-42, with plaintext warnings before entry and export, keyboard/touch-reachable controls, no credentials fields, and a best-effort `beforeunload` warning when dirty. Keep actual styling adjustable without changing approved behavior.
- [ ] **Step 4: Run** component tests, typecheck, and build; expect pass. Commit only Task 6 files.

### Task 7: Printable PDF projection and download

**Files:** Create `src/pdf/report.ts`, `src/pdf/report.test.ts`, `src/pdf/download.ts`, `src/pdf/download.test.ts`; modify `src/ui/FileActions.tsx`, `src/App.test.tsx`.

**Interfaces:** `buildR1PdfDefinition(vault: VaultV1, generatedAt: string): PdfDefinition` creates the approved record-card content, where `PdfDefinition` is a local type alias to the Task 1-validated library definition type; `downloadR1Pdf(vault: VaultV1, generatedAt: string): Promise<void>` verifies supported characters and initiates the candidate download. The exact candidate/font comes only from Task 1 evidence.

- [ ] **Step 1: Write failing tests** for populated/empty sections, all stored fields including full numbers and metadata, generation time/page information, long-note continuation, English/Latin + INR glyph, unsupported-character actionable failure, and PDF export not altering JSON unsaved state.

```ts
expect(JSON.stringify(buildR1PdfDefinition(emptyVault, generatedAt))).toContain('No bank accounts recorded');
expect(JSON.stringify(buildR1PdfDefinition(emptyVault, generatedAt))).toContain('No loans recorded');
await expect(downloadR1Pdf(vaultWithUnsupportedScript, generatedAt)).rejects.toThrow();
```
- [ ] **Step 2: Run** `npm test -- src/pdf/report.test.ts src/pdf/download.test.ts src/App.test.tsx`; expect failure before implementation.
- [ ] **Step 3: Implement the PDF projection** with the C-45-selected `pdfmake@0.3.16`/OFL Noto Sans/explicit-wrapping approach. Keep it read-only and separate from JSON serialization. Stop export rather than replacing unsupported text; use the confirmed timestamped filename and plaintext warning. Safari/mobile compatibility remains a Task 8 release check, not a Task 7 precondition.
- [ ] **Step 4: Run** focused tests, typecheck, and build; expect pass. Manually inspect the PDF with synthetic long/empty cases; commit Task 7 files only.

### Task 8: Browser acceptance, deployment preflight, and documentation alignment

**Files:** Create `docs/validation/r1-browser-matrix.md`; modify [DECISIONS.md](../../../DECISIONS.md) and affected approved docs only for evidence/corrections; add GitLab Pages CI configuration only after actual project URL/runner facts are known.

**Interfaces:** Consume the complete R1 app and approved acceptance matrix. Produce a browser/device evidence record and a release-readiness assessment; no future-release feature.

- [ ] **Step 1: Run** the full test suite, explicit `npx tsc -b`, and `npm run build`; record commands, versions, pass/fail output, and package versions. Fix concrete failures before proceeding.
- [ ] **Step 2: Exercise** R1-01–R1-07 with synthetic records in current stable Chrome/Safari on macOS, Chrome on Android, and Safari on iPhone. Record exact OS/browser/device versions, file save/reopen, blocked/cancelled downloads, form-draft guards, PDF print/pagination, empty-vault PDF, and unsupported-character behavior. Record any unavailable device as a release gap, not a pass.
- [ ] **Step 3: Validate** GitLab Pages base path/CI only after the owner provides or confirms the project URL and runner availability; do not invent a remote or claim deployment. If unavailable, document the blocker and keep deployment readiness open.
- [ ] **Step 4: Compare** observed behavior to the [R1 specification](../specs/2026-12-19-r1-design.md), update [DECISIONS.md](../../../DECISIONS.md) and documentation for approved corrections, then commit the evidence and any separately reviewed CI/doc changes. Do not claim R1 complete until all required acceptance checks pass.

## Spec coverage check

| Approved requirement | Owning tasks |
| --- | --- |
| R1-01 open access and vault start | 2, 5, 6, 8 |
| R1-02 bank accounts and loans | 2, 3, 4, 6, 8 |
| R1-03 CRUD and form drafts | 3, 4, 5, 6, 8 |
| R1-04 printable PDF | 1, 7, 8 |
| R1-05 local-file save/open | 3, 4, 5, 6, 8 |
| R1-06 versioned portable format | 2, 3, 4, 8 |
| R1-07 plaintext and unsaved warnings | 5, 6, 7, 8 |

## Self-review and handoff

Self-review compared the approved R1-01–R1-07 acceptance criteria and data contract with the task map above. The five Review Focus cases have owning tests or validation steps; the record error type, record-field types, and download-token handoff are now explicit across tasks. This plan is a proposed execution argument, not permission to start. Owner review must confirm the plan, dependency list, and execution method; only then can the implementation skills, worktree setup, scaffold, or dependencies be used.

## Hosting amendment (owner-approved 2026-12-20)

The owner replaced GitLab Pages with GitHub Pages after R1 implementation started. Historical GitLab references above describe the original approved plan, not current deployment instructions. Task 8's deployment preflight is superseded by [the GitHub Pages design](../specs/2026-12-20-github-pages-design.md) and [implementation plan](./2026-12-20-github-pages.md). R1's product scope and browser release gates are unchanged.

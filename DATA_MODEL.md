# Family Vault — Logical Data Model

Status: Owner-approved R1 logical format (2026-12-19). A strict version-1 browser codec is implemented on the isolated R1 branch; no migration has been implemented or specified for R1. Browser acceptance remains open.

## Design rules from project context

- JSON-based, versioned, portable logical structure independent of local-file or future cloud storage.
- Stable unique identifiers for records, plus created and updated timestamps.
- Explicit schema versioning and migration support as the product evolves.
- No R1 user ID, Gmail ID, password, cryptographic key, or future sharing metadata.
- The initial model contains only the two R1 categories: bank accounts and loans.

## R1 envelope

```json
{
  "schemaVersion": 1,
  "vaultId": "<opaque-stable-vault-id>",
  "bankAccounts": [],
  "loans": []
}
```

This is the owner-approved **version-1 logical contract**. A strict reader/writer now exists in the R1 implementation branch; release/browser validation is still pending. A stable, opaque UUID v4 `vaultId` belongs in version 1; it identifies the vault, not a user or Google account. It is generated for a new vault, retained across saves/imports, and validated on import. The bank-account and loan field lists and INR amount representation are confirmed for R1; remaining technical validation work is tracked in [DECISIONS.md](./DECISIONS.md).

### Common record metadata

| Field | Meaning | Rule |
| --- | --- | --- |
| `id` | Random UUID v4 record identifier | Unique across both R1 categories; created once, never reused. |
| `createdAt` | Creation instant | UTC timestamp in `YYYY-MM-DDTHH:mm:ss.sssZ` form; immutable after creation. |
| `updatedAt` | Most recent change instant | Same UTC form; changes on modification and is not before `createdAt`. |

The implementation must not derive IDs from account or loan numbers. The confirmed date-only loan start date must not be converted into a time-zone-dependent instant.

### Bank-account information

| Field | Purpose | Status |
| --- | --- | --- |
| `institutionName` | Identify the bank or financial institution | Required |
| `accountName` | User-recognisable account label/holder description | Optional |
| `accountType` | User-entered account type | Optional |
| `accountNumber` | Full account identifier, treated as sensitive plaintext | Optional; full value allowed by owner decision |
| `branch` | Branch description | Optional |
| `nomineeName` | Name of the account nominee | Optional; owner-confirmed |
| `notes` | Non-secret notes | Optional |

### Loan information

| Field | Purpose | Status |
| --- | --- | --- |
| `lenderName` | Identify the lender | Required |
| `loanName` | User-recognisable label | Required |
| `loanNumber` | Full loan/account reference, treated as sensitive plaintext | Optional; full value allowed by owner decision |
| `loanType` | User-entered type | Optional |
| `loanStartDate` | Date the loan started, stored as a date-only value | Optional; real `YYYY-MM-DD` date without time-zone conversion |
| `originalAmount` | Original principal in INR | Optional; decimal string with exactly two fractional digits, e.g. `"125000.00"` |
| `outstandingAmount` | Current balance entered by user in INR | Optional; same decimal-string format, e.g. `"82000.50"` |
| `notes` | Non-secret notes | Optional |

No account balance, transaction history, repayment schedule, calculations, or automatic bank integration is assumed. R1 loan amounts are INR only; no currency selector or multi-currency schema is proposed. The two optional amounts are non-negative rupee **strings** with exactly two decimal places, plain digits and a decimal point, with no `₹` symbol or grouping separators in JSON; an unprovided amount is omitted. They must not be serialized as floating-point JSON numbers. Forms accept up to two fractional digits and at most 15 integer digits; `12` and `12.5` become `"12.00"` and `"12.50"`. Negative amounts, exponent notation, and extra fractional digits are invalid. Imported JSON accepts only canonical two-decimal strings without unnecessary leading zeroes (except `"0.00"`). Display formatting may add the INR symbol and grouping without changing the stored value. Full bank-account and loan numbers are permitted, but R1 JSON files and PDFs are **unencrypted** and must never be described as securely stored by the application. No passwords, PINs, CVVs, or online-banking credentials belong in any field, including notes.

## Validation and compatibility policy

- Import must validate the whole file before replacing the open vault. Files larger than 5 MiB, malformed JSON, missing/unsupported `schemaVersion`, unknown fields at the root or in an R1 record, invalid UUID v4 values, duplicate record IDs across either category, invalid dates/timestamps, and invalid required fields must produce a clear error without partial import. UUID v4 values are canonical lowercase hyphenated text; metadata timestamps are valid UTC instants in millisecond-precision `Z` form, with `updatedAt >= createdAt`.
- R1 writes `schemaVersion: 1` only. An unknown future version must be rejected with a non-destructive message, not downgraded or silently truncated.
- The actual serialized UTF-8 JSON snapshot must remain within the 5 MiB import ceiling. Reject a record commit that would exceed it, without changing the vault or discarding the form values.
- Required text fields contain non-whitespace content. Blank optional text is omitted. Import rejects `null`, non-string text, empty strings, and whitespace-only optional text. Accepted text is preserved, including leading zeroes in account and loan numbers. Short text fields have a 200-Unicode-code-point limit; `notes` has a 10,000-code-point limit. Forms and imports use the same limits and never silently truncate.
- Changes to the persisted shape require a new schema version and a documented migration in the release that introduces the change. R1 only needs a version-1 reader/writer; it does not need speculative migrations.
- A load/save round trip should preserve all supported R1 information, the `vaultId`, and stable record IDs/timestamps. Unknown fields in an otherwise version-1 file are rejected rather than silently dropped or omitted from the PDF.
- Delete removes a record from the current vault; any previously downloaded file remains an independent snapshot until the user saves a new file.

## Future compatibility limits

R2 vault identity, R3 encryption envelope, R4 storage metadata, R5–R6 new categories and attachments, and R7–R8 sharing metadata must be designed in their own release specifications. They must not appear as empty fields or unused abstractions in R1 merely for anticipated compatibility. See [ARCHITECTURE.md](./ARCHITECTURE.md) and [ROADMAP.md](./ROADMAP.md).

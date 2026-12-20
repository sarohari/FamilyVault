# R1 PDF candidate compatibility check

Scope: a disposable, synthetic-data validation of [R1-04](../superpowers/specs/2026-12-19-r1-design.md), C-21 and C-38 in [DECISIONS.md](../../DECISIONS.md), and the [version-1 data contract](../../DATA_MODEL.md). This is not the application PDF implementation.

## Acceptance checklist

- All stored bank-account and loan fields, including full identifiers, optional values, notes, record IDs and timestamps; title, generation time, readable-information warning, vault ID and page number.
- Portrait record cards with separately titled categories; intelligible empty messages for both categories.
- Long notes continue on later pages with clear record identification and no clipping or dropped text; keep smaller cards together when practical.
- Render English/Latin text and INR ₹ faithfully. Unsupported content gives a field-specific, actionable error and creates no PDF; JSON still retains the original Unicode.
- PDF reflects committed in-memory data without rewriting JSON, clearing unsaved state, or replacing the JSON save action.
- Local browser download with the non-identifying filename and readable output in print preview on current stable Chrome and Safari on macOS, Chrome on Android, and Safari on iPhone. Record exact tested versions and hardware; untested is not a pass.

## Result: not approved for adoption

On 2026-12-19, a localhost-only browser fixture exercised `pdfmake@0.3.16` (MIT package) with its bundled Roboto Regular/Medium faces, portrait A4 two-column cards, repeating long-card headers, and a font-glyph preflight. Only the disposable spike installed the package. The tested minified script and complete bundled VFS were 896,120 and 854,773 bytes uncompressed (approximately 788 KB combined with gzip). This is a spike measurement, not a production bundle estimate or dependency selection. The [pdfmake browser documentation](https://pdfmake.github.io/docs/0.3/getting-started/client-side/) describes the bundled font VFS.

| Acceptance check | Observation |
| --- | --- |
| All fields, portrait cards and report metadata | Chrome downloaded a one-page populated report. Native macOS PDFKit extraction and page rendering showed each bank and loan field, record metadata, full numbers with leading zeroes, date-only loan start date, title, warning, footer vault ID and page count. |
| Empty sections | Chrome downloaded one portrait page with both specified empty messages, title, generation time, warning and footer metadata. |
| Long note and continuation | Default wrapping **failed**: a valid 10,000-code-point note with 125 ordered markers and an unbroken run made the table exceed its right margin. On the 3-page PDF the last run visibly clipped. With `wordBreak: 'break-all'` applied to values, the same note fit across 4 pages; PDFKit extraction matched all source non-whitespace characters in order and all pages were visually inspected. The bank-card heading repeated and the following loan card remained intact, although its section heading was left on the preceding page. Keep headings with the first card in the next layout review. |
| Latin and INR | Common accented Latin samples (including Polish and Vietnamese) and both INR amounts rendered and extracted correctly. **Coverage gap:** the bundled faces lack glyphs for valid Latin U+A7B5 (`ꞵ`) and U+2C65 (`ⱥ`); the extended-Latin fixture stopped at U+A7B5 instead of downloading. Font coverage needs review against C-38, not a narrower JSON contract. |
| Unsupported-character error | A valid JSON note containing U+6F22 produced an error naming Bank accounts → Notes and the code point and suggesting editing that field or keeping the unchanged JSON. Chrome created no PDF for that case. |
| JSON independence | The fixture compared the exact serialized JSON before and after each PDF attempt; the unsaved indicator remained on. A separate Chrome JSON download matched byte-for-byte and retained the unsupported Unicode. This covers the fixture boundary, not future app session integration. |
| Browser download and print readability | Chrome wrote actual PDF files with the UTC timestamp-only filename. The real Chrome PDF viewer opened print preview for the 4-page wrapped report; page 1 was inspected in preview, all 4 pages in native renders. No physical print job was sent. Safari and mobile download/print remain unverified. |

### Browser matrix

| Target | Browser / OS / device actually observed | Coverage |
| --- | --- | --- |
| Chrome on macOS | Chrome 159.0.8154.108; macOS 27.0 (26A428); Apple Silicon Mac17,3 | Populated/empty/long actual downloads; both unsupported checks returned no files; independent JSON download verified. Native renders and Chrome print preview as described above. |
| Safari on macOS | Safari 27.0 (22625.1.29.11.27); same macOS and Mac17,3 | Actual installed Safari returned PDF blobs for populated, empty and long fixtures and blocked both unsupported cases. This was an in-browser `getBlob()` probe, not a user-gesture download, print preview, or page-by-page Safari inspection. WebDriver could not start because Safari's remote automation was disabled; no settings changed. |
| Chrome on Android | No test device or browser version observed | Untested; Android device enumeration was empty. |
| Safari on iPhone | No test device or browser version observed | Untested; no iPhone test session was available. |

**Gate:** No version/font pair is selected. Do not add an app dependency or start Task 7. Return to the owner/design review to resolve Latin coverage and rerun the missing device and Safari download/print checks. A wrapping change repaired one sampled layout defect; it is not acceptance of the candidate. No application code, permanent dependency, or real user records were added.

## Owner-requested retry: Noto Sans plus explicit wrapping (2026-12-20)

The owner chose a retry of the preferred candidate. A second **disposable** localhost fixture used `pdfmake@0.3.16` with static Noto Sans Regular and Bold from the [Noto font project](https://github.com/notofonts/latin-greek-cyrillic), under its [SIL Open Font License 1.1](https://github.com/notofonts/latin-greek-cyrillic/blob/main/OFL.txt). The fonts were supplied to pdfmake through its [custom VFS mechanism](https://pdfmake.github.io/docs/fonts/custom-fonts-client-side/vfs/); value cells used `wordBreak: 'break-all'`. Short cards were kept together, while the long bank card was allowed to continue with a repeating identification row. This was not wired into the application.

| Check | Retry observation |
| --- | --- |
| Font identity and size | Regular 621,572 bytes, SHA-256 `478c558ea716033cd60c03438f628dfa75694dcf6b5f6d505a2f05fd2b4f3823`; Bold 631,484 bytes, SHA-256 `1df075a380fc7cb898acf64c1f7b3b4dd780de3caa860178bf929de35817a913`. The generated fixture VFS was 1,685,317 bytes before compression. These are spike assets, not a production bundle estimate or dependency selection. |
| Populated and empty reports | Actual Chrome 159.0.8154.108 headless downloads produced a two-page populated PDF and a one-page empty PDF. Native PDFKit text extraction found all synthetic bank/loan fields, full leading-zero account and loan numbers, optional nominee, loan start date, both INR amounts, record metadata, title, generated time, warning, vault ID, page numbers, and both empty-section messages. All populated and empty pages were rendered and visually inspected. |
| Long note | Chrome downloaded a four-page portrait PDF. Native PDFKit extraction, after removing only repeated card headers and page footers and ignoring layout whitespace, matched the source 10,000-code-point note **exactly**: all 125 ordered markers and all 8,750 trailing `x` characters. All four pages were rendered and visually inspected; the long card continued under a repeated heading without clipping, and the following loan card remained together. |
| Latin/INR and unsupported glyphs | Noto Sans rendered and extracted the previously missing Latin U+A7B5 (`ꞵ`) and U+2C65 (`ⱥ`) and INR `₹`. U+6F22 (`漢`) and fullwidth Latin U+FF21 (`Ａ`) were absent from these font files. A field-specific preflight blocked both attempts before download, named the code point, and directed the user to edit the field or retain the unchanged JSON. Whether fullwidth Latin must render, rather than error, under C-38 remains an explicit scope interpretation to settle. |
| PDF/JSON independence | The fixture reported the serialized synthetic JSON unchanged after each download attempt. This does not validate the future application-session integration. |
| Browser/print coverage | Only the installed macOS Chrome headless browser was exercised in this retry. Safari user-gesture download and print preview, Chrome print preview for this revised output, Chrome on Android, and Safari on iPhone were **not** verified by this retry. The earlier Safari `getBlob()` probe does not establish those behaviors. A subsequent attempt to attach the available Safari UI control failed twice because its trusted process exited before returning a page state; no Safari result is inferred from that failure. |

**Retry gate: still open.** The revised font/layout passed the sampled Chrome download, content-integrity, glyph, and native-render checks, but the required target-browser download/print matrix is incomplete and the fullwidth-Latin interpretation is unresolved. Do not adopt `pdfmake`, add its fonts or package to the app, or start Task 7 on this evidence alone. The fixture and generated PDFs were disposable synthetic artifacts; no real records were used.

**Subsequent owner ruling (2026-12-20):** C-45 changes the sequencing after this retry. Proceed with Task 7 using the tested candidate; retain the incomplete Safari/mobile and print checks as **R1 release** gates. An unrenderable fullwidth Latin character receives an actionable error rather than silent replacement. The historical retry result above records what the spike alone proved, not the later implementation permission.

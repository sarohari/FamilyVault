# R1 browser and release-readiness evidence (in progress)

Status: **Not release-ready.** C-45 allowed R1 PDF implementation after the Noto Sans retry, without removing any required release check. This file distinguishes actual application observations, automated checks, and unverified targets. It does not claim R1 acceptance.

## Automated checks on the isolated implementation branch

On 2026-12-20 after the whole-branch review fixes, `npm test` passed **47/47 tests in 8 files**; explicit `npx tsc -b` exited 0; `npm run build` exited 0 using Node 26.4.0, npm 11.17.0, and Vite 8.4.4. Production assets: initial JS 246.12 kB / 77.39 kB gzip, deferred pdfmake JS 847.14 kB / 314.88 kB gzip, CSS 10.03 kB / 3.27 kB gzip, and two local Noto Sans font files of 621,572 and 631,484 bytes. Vite reported a chunk-size warning for the deferred PDF chunk, not a build failure. The static distribution includes the font OFL and pdfmake MIT notices.

Direct package versions are pinned in [package.json](../../package.json) and [package-lock.json](../../package-lock.json), including `pdfmake@0.3.16`. The earlier Task 6 baseline had 31 tests and no PDF implementation; it has been superseded by these results.

The review-fix tests cover a named JSON confirmation surviving a PDF export, a draft becoming dirty while a file read is pending, malformed UTF-8 rejection without changing the dirty open vault, modal focus containment/restoration, and visible error feedback when a record's creation time is ahead of the device clock. These are automated checks; browser-specific behavior is listed separately below.

## Required application browser matrix

| Target | Actual application check | Result |
| --- | --- | --- |
| Chrome on macOS | **Chrome 159.0.8154.108, headless**, macOS 27.0 (26A428), Apple M5 Mac17,3. Synthetic browser UI created bank and loan records, downloaded version-1 JSON with full leading-zero numbers and IDs, kept unsaved status until download confirmation, preserved the earlier file after a newer edit, reopened both records, and rejected malformed JSON without replacing them. It downloaded actual one-page empty and four-page long-note PDFs with timestamp-only filenames; native PDFKit extraction matched every source character of the 10,000-code-point note after removing repeated page headers/footers, and all pages were rendered and inspected. Unsupported U+6F22 produced a field-specific error and no PDF. Review-fix probes verified that a PDF download does not obscure the named JSON backup confirmation and cancelling JSON remains unsaved; modal focus/Shift+Tab/Escape restoration worked; a 200-character unbroken bank or loan name wrapped inside the PDF (all 800 heading/value `W` characters extracted, page visually inspected). No page errors. Print preview, blocked-download behavior, and a full keyboard pass were not verified. Google listed .107/.108 as [stable on 2026-12-15](https://chromereleases.googleblog.com/2026/12/stable-channel-update-for-desktop_0515809033.html), but had [updated stable to .112/.113 by 2026-12-17](https://chromereleases.googleblog.com/2026/12/stable-channel-update-for-desktop_01147941507.html); therefore this installed patch does not satisfy the exact current-stable check. | **Partial**, not full R1 browser pass |
| Safari on macOS | The installed Safari 27.0 (22625.1.29.11.27) was observed only in the earlier disposable `getBlob()` fixture, not through the current app. Safari UI control failed to attach in the retry; user-gesture download, print preview, and current-app workflows remain unverified. | **Open** |
| Chrome on Android | No Android device or actual Chrome-on-Android session available. | **Open** |
| Safari on iPhone | No iPhone device or actual Safari-on-iPhone session available. | **Open** |

Supplementary only: Chrome on macOS in a 390×844 touch-enabled mobile viewport exposed Save vault file and the More-menu actions, and downloaded an empty PDF. A valid 200-character unbroken record name initially widened the page to 3,289 pixels and pushed View details beyond the viewport; after the review fix, scroll width was 390 pixels and the button's right edge 357 pixels. This is **Chromium emulation, not Chrome on Android or Safari on iPhone** and does not complete either required mobile row.

The disposable PDF feasibility findings and font hashes remain in [the candidate report](./r1-pdfmake.md). The actual app check above supersedes its Chrome fixture result where tested; it does not promote any untested target to a pass. All browser exercises used synthetic records only, and downloaded scratch files were not committed.

## Acceptance coverage still required

- Complete real Safari macOS, Chrome Android, and Safari iPhone application workflows with exact versions/device models: entry, CRUD, form-draft guards, file save/reopen, PDF download, and print readability. Obtain actual device access or record a conscious release decision; emulation is supplementary.
- In the revised app, check Chrome and Safari print preview, blocked/cancelled downloads, keyboard/touch interaction, and best-effort leave warnings. Current automated tests cover portions of these rules but are not a browser pass.
- Verify additional invalid imports (future version, unknown fields, size limit) and draft/newer-edit confirmation paths in representative browsers. Domain/component tests already cover these cases; actual device evidence remains open.
- Compare final observed behavior to R1-01–R1-07 in [the approved specification](../superpowers/specs/2026-12-19-r1-design.md) before declaring R1 accepted.

## Deployment preflight

`git remote -v` returned no remote on 2026-12-20. No GitLab project URL or runner availability has been confirmed, so no GitLab Pages base path, CI config, deployment, or publication was attempted. Deployment readiness remains open; do not invent a URL or claim publication.

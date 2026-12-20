# R1 browser and release-readiness evidence (in progress)

Status: **Not release-ready.** C-45 allowed R1 PDF implementation after the Noto Sans retry, without removing any required release check. This file distinguishes actual application observations, automated checks, and unverified targets. It does not claim R1 acceptance.

## Automated checks on the isolated implementation branch

On 2026-12-20 after the whole-branch review fixes, `npm test` passed **47/47 tests in 8 files**; explicit `npx tsc -b` exited 0; `npm run build` exited 0 using Node 26.4.0, npm 11.17.0, and Vite 8.4.4. Production assets: initial JS 246.12 kB / 77.39 kB gzip, deferred pdfmake JS 847.14 kB / 314.88 kB gzip, CSS 10.03 kB / 3.27 kB gzip, and two local Noto Sans font files of 621,572 and 631,484 bytes. Vite reported a chunk-size warning for the deferred PDF chunk, not a build failure. The static distribution includes the font OFL and pdfmake MIT notices.

Direct package versions are pinned in [package.json](../../package.json) and [package-lock.json](../../package-lock.json), including `pdfmake@0.3.16`. The earlier Task 6 baseline had 31 tests and no PDF implementation; it has been superseded by these results.

The review-fix tests cover a named JSON confirmation surviving a PDF export, a draft becoming dirty while a file read is pending, malformed UTF-8 rejection without changing the dirty open vault, modal focus containment/restoration, and visible error feedback when a record's creation time is ahead of the device clock. These are automated checks; browser-specific behavior is listed separately below.

## Required application browser matrix

| Target | Actual application check | Result |
| --- | --- | --- |
| Chrome on macOS | **Chrome for Testing 159.0.8154.112, headless**, macOS 27.0 (26A428), Apple M5 Mac17,3. Google's [2026-12-17 stable announcement](https://chromereleases.googleblog.com/2026/12/stable-channel-update-for-desktop_01147941507.html) lists .112/.113 for Mac; the temporary .112 build came from Google's [Chrome for Testing catalog](https://googlechromelabs.github.io/chrome-for-testing/known-good-versions-with-downloads.json). Synthetic app UI created bank and loan records, downloaded version-1 JSON retaining full leading-zero numbers and IDs, kept unsaved status until confirmation, preserved the earlier file after a newer edit, reopened both records, and rejected malformed, future-version, unknown-field, over-5-MiB, and invalid-UTF-8 files without replacement. Actual one-page empty and four-page long-note PDFs downloaded with timestamp-only filenames; native PDFKit extraction matched all 10,000 source note characters after excluding repeated headers/footers, and all pages rendered. Unsupported U+6F22 gave a field-specific error and no PDF. A PDF download did not obscure the named JSON backup confirmation; declining it kept the vault unsaved. Keyboard modal focus/Shift+Tab/Escape restoration worked. A 200-character unbroken name wrapped in both bank and loan PDF cards (800/800 heading/value `W` characters extracted; page visually inspected). With Playwright downloads refused, the app still requested explicit confirmation and declining kept the vault unsaved. No page errors. Print preview, native browser policy blocking, and a full keyboard pass remain unverified. | **Partial**, current-stable browser exercised but not full R1 pass |
| Safari on macOS | The installed Safari 27.0 (22625.1.29.11.27) was observed only in the earlier disposable `getBlob()` fixture, not through the current app. Safari UI control failed to attach in the retry; user-gesture download, print preview, and current-app workflows remain unverified. | **Open** |
| Chrome on Android | No Android device or actual Chrome-on-Android session available. | **Open** |
| Safari on iPhone | No iPhone device or actual Safari-on-iPhone session available. | **Open** |

Supplementary only: the current-stable Chrome for Testing build on macOS in a 390×844 touch-enabled mobile viewport exposed Save vault file and the More-menu actions, and downloaded an empty PDF. A valid 200-character unbroken record name initially widened the page to 3,289 pixels and pushed View details beyond the viewport; after the review fix, scroll width was 390 pixels and the button's right edge 357 pixels. This is **mobile-shape emulation on macOS, not Chrome on Android or Safari on iPhone** and does not complete either required mobile row. The earlier installed Chrome 159.0.8154.108 checks are superseded where .112 repeated the same workflows.

The disposable PDF feasibility findings and font hashes remain in [the candidate report](./r1-pdfmake.md). The actual app check above supersedes its Chrome fixture result where tested; it does not promote any untested target to a pass. All browser exercises used synthetic records only, and downloaded scratch files were not committed.

## Procedure for the remaining device checks

Use a secure-context URL that the device can actually reach, such as an approved HTTPS preview. The app calls `crypto.randomUUID()` when creating IDs; [MDN documents this API as secure-context-only](https://developer.mozilla.org/en-US/docs/Web/API/Crypto/randomUUID). `http://localhost` is a special trusted case **on the device itself**, but a phone opening the Mac's plain-HTTP LAN address is not the same case ([secure-context rules](https://developer.mozilla.org/en-US/docs/Web/Security/Defenses/Secure_Contexts)). Do not count a failed LAN-HTTP test as an app/browser incompatibility. No preview URL, deployment, or device access has yet been established.

For each actual target, record browser/OS version, device model, URL/context, test date, and observed result; use synthetic data only. Run this sequence against the same build: create a bank account and loan with full leading-zero numbers, optional fields, and a long note; view/edit/delete and verify draft guards; download JSON, confirm it, edit again, and reopen the earlier file to verify its independence; attempt malformed/future-version/unknown-field imports over a dirty vault; download empty and populated PDFs, inspect all fields/continuations, and open browser print preview. Also exercise unsupported text, cancelled/blocked downloads where the browser offers that behavior, keyboard or touch navigation, and best-effort leave warnings. Record failures and unavailable behaviors explicitly, not as passes. Use the approved R1 specification as the acceptance oracle rather than this checklist as a substitute.

## Acceptance coverage still required

- Complete real Safari macOS, Chrome Android, and Safari iPhone application workflows with exact versions/device models: entry, CRUD, form-draft guards, file save/reopen, PDF download, and print readability. Obtain actual device access or record a conscious release decision; emulation is supplementary.
- In the revised app, check Chrome and Safari print preview, native blocked-download policy, full keyboard/touch interaction, and best-effort leave warnings. The Playwright refusal above is a controlled simulation, not every real browser blocking mode.
- Verify invalid-import and draft/newer-edit confirmation paths on the other representative browsers. The current-stable Chrome checks and automated tests cover portions of these rules; actual Safari/mobile evidence remains open.
- Compare final observed behavior to R1-01–R1-07 in [the approved specification](../superpowers/specs/2026-12-19-r1-design.md) before declaring R1 accepted.

## Deployment preflight

`git remote -v` returned no remote on 2026-12-20. No GitLab project URL or runner availability has been confirmed, so no GitLab Pages base path, CI config, deployment, or publication was attempted. Deployment readiness remains open; do not invent a URL or claim publication.

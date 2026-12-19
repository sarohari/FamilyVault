# R1 browser and release-readiness evidence (in progress)

Status: **Not release-ready.** This file records actual checks, not assumed compatibility. The application PDF feature remains gated by [the PDF candidate check](./r1-pdfmake.md); no PDF dependency or implementation has been adopted. This is provisional Task 8 evidence and does not claim R1 acceptance.

## Automated checks on the isolated implementation branch

At the Task 6 commit (`2f42130`), `npm test` passed 31/31 tests in 6 files, `npx tsc -b` exited 0, and `npm run build` exited 0 (Vite 8.4.4; output JS 237.98 kB / 74.22 kB gzip and CSS 9.91 kB / 3.23 kB gzip). The local Vite server returned HTTP 200 on `127.0.0.1:5173` on 2026-12-19. This is not a browser-interaction pass.

Direct package versions are pinned in [package.json](../../package.json) and [package-lock.json](../../package-lock.json): React/React DOM 19.3.1, Vite 8.4.4, TypeScript 7.1.2, Tailwind CSS 4.3.5, Vitest 5.1.2, React Testing Library 16.3.3. The direct dependencies' installed package metadata declared MIT except TypeScript (Apache-2.0). No `pdfmake` application dependency is present.

## Required application browser matrix

| Target | Actual application check | Result |
| --- | --- | --- |
| Chrome on macOS | Not yet exercised through an interactive browser. The integrated browser page request did not return; native computer/browser control reset before returning an inventory. Local HTTP 200 alone is not a UX result. | Open |
| Safari on macOS | Not yet exercised for the application. The earlier PDF spike generated Safari blobs but did not establish download/print behavior. | Open |
| Chrome on Android | No device/browser session available in the Task 1 check. | Open |
| Safari on iPhone | No device/browser session available in the Task 1 check. | Open |

The PDF spike's observed versions and device identifiers are recorded in [its evidence](./r1-pdfmake.md). They must not be reused as application test passes. Exact current browser/OS/device versions, keyboard/touch behavior, download/open, print, pagination, and blocked/cancelled download observations are required for actual acceptance.

## Acceptance coverage still required

- R1-01–R1-03: no-sign-in entry, both categories, full CRUD, validation, delete cancel/confirm, changed-draft guards and leave warning in actual desktop/mobile browsers.
- R1-04: candidate/font decision, faithful all-field PDF, empty and long-page layouts, INR/Latin/unsupported characters, actual download and print in required browsers.
- R1-05–R1-06: local file save/reopen with stable IDs and leading zeroes, malformed/future/unknown/over-limit rejection without replacement, no overwrite promise, exact 5 MiB UTF-8 write boundary.
- R1-07: visible plaintext warnings, truthful download confirmation, newer-edit/draft unsaved status, best-effort browser leave warning.

Automated tests cover portions of these contracts; they do not replace the representative browser matrix. R1 cannot be called complete while the PDF gate or required browser rows remain open.

## Deployment preflight

`git remote -v` returned no remotes in this worktree on 2026-12-19. No GitLab project URL or runner availability has been confirmed; no GitLab Pages base path, CI config, deployment, or publication has been attempted. This remains an explicit release-readiness blocker.

# Family Vault GitHub Pages Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Publish an HTTPS pre-release Family Vault static build through GitHub Pages without changing R1 product behavior or declaring R1 accepted.

**Architecture:** Vite emits root-relative `/FamilyVault/` production asset URLs; GitHub Actions installs locked dependencies, runs checks, uploads `dist/`, and deploys Pages. A dedicated `preview` branch, not the incomplete implementation on `main`, triggers publication. The Pages site is public, but user records stay in browser memory and local downloads.

**Tech Stack:** Existing React/TypeScript/Vite/npm; GitHub Actions and official GitHub Pages actions; no new application dependency.

**Spec:** [GitHub Pages hosting design](../specs/2026-12-20-github-pages-design.md)

## Global constraints

- Preserve R1-01–R1-07 and the nine-release scope; no authentication, encryption, cloud record storage, or backend in this hosting change.
- Use synthetic data only in testing; never commit records, credentials, or generated `dist/`.
- GitHub Pages may expose the site publicly. Owner approved a public pre-release test site, not an R1 release-ready claim.
- Preserve the one-commit `origin/main` divergence when integrating this branch; inspect it before a merge/rebase and do not overwrite upstream edits.
- If Pages settings, account plan, or GitHub authentication block deployment, record the exact result and leave publication open. No paid upgrade by default.

## Review focus

1. `/FamilyVault/` entry loads but deferred PDF chunk or Noto Sans files 404 — production build and deployed PDF smoke check must catch this (Tasks 1–2).
2. Local development breaks when production `base` is added — local dev root remains `/` (Task 1).
3. A public preview is mistaken for R1 acceptance — matrix keeps real Safari/mobile/print checks open (Task 2).
4. Publishing by merging incomplete R1 to `main` loses the preview boundary — deploy from dedicated `preview` ref, preserving main (Task 2).
5. Existing upstream documentation is overwritten — inspect/retain the divergent `origin/main` change (Task 2).

## Planned file map

| Responsibility | Files |
| --- | --- |
| Production project base | `vite.config.ts`; no new package |
| Hosting authority and decision | `PROJECT_CONTEXT.md`, `ARCHITECTURE.md`, `DECISIONS.md` |
| Plan amendment/evidence | `docs/superpowers/plans/2026-12-19-r1-family-vault.md`, `docs/validation/r1-browser-matrix.md` |
| Pages build/publish | `.github/workflows/pages.yml` |

---

### Task 1: Project-path build and hosting documentation

**Files:** Modify `vite.config.ts`, `PROJECT_CONTEXT.md`, `ARCHITECTURE.md`, `DECISIONS.md`, and append a hosting amendment to the old R1 plan.

**Interfaces:** Vite `base` is `/FamilyVault/` for production build and `/` for local dev; existing `npm run build` produces `dist/index.html` with correct asset URLs. Documentation records GitHub Pages as the owner-selected host, with no R1 scope change.

- [ ] **Step 1: Verify RED:** run the existing production build and inspect `dist/index.html` and a built PDF/font asset URL; a check requiring `/FamilyVault/` URLs must fail against the current root-base configuration. Do not add an implementation-mirroring unit test.
- [ ] **Step 2: Implement the minimal Vite base setting** using the config command/mode, keeping local dev at `/`. Update the named documents, correcting stale “no app scaffold/remote” language and recording the owner's GitHub choice as a dated decision. Append a short supersession note to the original R1 plan rather than rewriting completed tasks.
- [ ] **Step 3: Verify GREEN:** `npm test` (all pass), `npx tsc -b` (exit 0), `npm run build` (exit 0), and inspect built entry/chunk/font URLs (all under `/FamilyVault/`). Serve/inspect the production build locally at that path; verify local dev still uses `/`.
- [ ] **Step 4: Commit** only Task 1 files with the verified result in this plan's ledger.

### Task 2: Pages workflow, preview publication, and evidence

**Files:** Create `.github/workflows/pages.yml`; modify `docs/validation/r1-browser-matrix.md` and `DECISIONS.md` for observed results.

**Interfaces:** On push to `preview`, a GitHub-hosted workflow checks out source, runs `npm ci`, `npm test`, and `npm run build`, uploads only `dist/`, then deploys Pages with `contents: read`, `pages: write`, `id-token: write`. Source is configured as GitHub Actions in repository Pages settings.

- [ ] **Step 1: Inspect** GitHub Pages availability/settings and official current workflow guidance. Preserve current `origin/main` changes by a reviewed integration before publication; ensure no real records are staged.
- [ ] **Step 2: Implement** the single Pages workflow with pinned official action revisions and an explicit preview-branch trigger. Configuration is validated by its actual GitHub run rather than an implementation-mirroring YAML unit test; the owner-approved plan accepts this configuration-file TDD exception.
- [ ] **Step 3: Verify locally** with `npm test`, `npx tsc -b`, `npm run build`, artifact path inspection, and `git diff --check`; commit the workflow. Push the current verified commit to `origin/preview` without changing `origin/main`, configure Pages Source: GitHub Actions if accessible, then inspect the actual run and site. Do not retry an uncertain push/deploy outcome blindly.
- [ ] **Step 4: Smoke-check** the published HTTPS entry, JS/CSS, deferred PDF/fonts and a synthetic create/save/empty-PDF workflow. Record URL, run, commit, success/failure and remaining Safari/Android/iPhone/print gates in the browser matrix and decision log; commit evidence. If settings or permissions prevent publication, record the blocker and do not claim hosting works.

## Self-review and handoff

The selected Actions approach, public preview, Vite project base, no R1 scope change, and release-check separation map to Tasks 1–2. The five review-focus risks have checks or explicit outcome recording. This is a deployment/configuration plan; behavior is validated at the build artifact and live site boundaries rather than with tests that merely search YAML or restate the Vite setting. Native/inline execution is the owner's current method. Review this plan before execution.

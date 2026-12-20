# Family Vault — Repository Instructions for Agents

## Purpose and authority

This repository uses Specification-Driven Development (SDD) and the **installed** Superpowers skills. Do not invent Superpowers commands or assert a skill was followed without reading and using its installed instructions. Direct owner instructions take precedence over this file. [PROJECT_CONTEXT.md](./PROJECT_CONTEXT.md) is authoritative for confirmed product decisions and the nine-release scope. [ROADMAP.md](./ROADMAP.md) must preserve that scope. The approved release specification governs behavior for that release; [ARCHITECTURE.md](./ARCHITECTURE.md) records the technical direction and later-release validation seams without implementing them; [DECISIONS.md](./DECISIONS.md) records decisions and unresolved questions.

## Current phase

R1 foundational documents, detailed design, and implementation plan are owner-approved. R1 implementation is underway in an isolated worktree using the owner's latest native/inline execution choice; do not dispatch per-task subagents. The PDF candidate checks are recorded in [r1-pdfmake.md](./docs/validation/r1-pdfmake.md). Under the owner's C-45 decision, Task 7 implemented the tested Noto Sans/pdfmake approach; remaining Safari/mobile and print checks gate R1 release, not implementation. Actual app evidence is in [r1-browser-matrix.md](./docs/validation/r1-browser-matrix.md). Authentication, encryption, cloud integration, and future-release features remain outside R1 and require their own specifications.

## SDD workflow

1. Read the relevant context, roadmap, requirements, decisions, and installed skill instructions.
2. Clarify product behavior and mark any unanswered major choice as `Open`, not as a silent default.
3. Write or revise a release specification with testable acceptance criteria and explicit out-of-scope items.
4. Review and approve the design with the owner before application implementation.
5. Use the installed Superpowers `writing-plans` skill for an implementation plan. Keep the specification as the authority and the plan as its task-by-task execution argument.
6. After plan review and approval, use the agreed execution method and relevant installed skills for small, test-driven increments and verification.
7. Review results against requirements, update documentation/decision log, and only then consider the next release.

The installed Superpowers design convention is `docs/superpowers/specs/YYYY-MM-DD-<topic>-design.md`; its plan convention is `docs/superpowers/plans/YYYY-MM-DD-<topic>.md`. These are file conventions, not executable commands. Follow current installed skill text if it changes. The approved R1 documentation baseline was committed as `3db8365`; verify current commits, worktree, and remotes before making later claims.

## Scope controls

- Preserve all nine release allocations in [ROADMAP.md](./ROADMAP.md); do not move a future feature into R1 for convenience.
- R1 has no user ID, Gmail ID, password, authentication, or encryption. It has only bank accounts and loans, CRUD, PDF download, local-file store/retrieve, and a versioned format.
- Design a portable logical format with stable record IDs/timestamps without adding unused future-release fields or speculative frameworks.
- Keep product, security, and architecture proposals visibly distinct from confirmed owner decisions.
- Never add personal data, credentials, secrets, or real user records to fixtures, logs, screenshots, commits, or agent messages.
- No paid service or dependency without justification and explicit owner approval.

## Document maintenance

- Every requirement should have a stable ID in [PRD.md](./PRD.md) or a release specification, and a checkable acceptance criterion.
- Record consequential choices, alternatives, rationale, and status in [DECISIONS.md](./DECISIONS.md).
- When scope changes, update the source decision, roadmap, requirements, release spec, architecture/security/data model as applicable, and tests/plans once those exist.
- Avoid duplicating the full roadmap or schema in every document; link to their authoritative homes.
- Do not label drafts as approved until the owner explicitly approves them.

## Environment note

At documentation start, this folder contained only [PROJECT_CONTEXT.md](./PROJECT_CONTEXT.md) and no app scaffold. Node.js and npm are installed. Git fails inside the sandbox with an `xcrun` path error but works outside it (`git version 2.54.0`); this is not evidence of a broken Command Line Tools installation. With owner authorisation, a local Git repository was initialised on `main` and the approved documentation/plan baseline was committed before isolated R1 implementation began. Verify current commit/remote status before making later claims. No application scaffolding or dependency installation was part of the earlier documentation-design phase; both are now part of the separately approved implementation plan.

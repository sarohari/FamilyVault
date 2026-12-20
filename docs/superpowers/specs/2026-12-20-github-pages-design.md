# Family Vault — GitHub Pages hosting design

Status: Hosting approach and native/inline implementation plan approved by owner on 2026-12-20; public pre-release deployment evidence is in [the browser matrix](../../validation/r1-browser-matrix.md). This changes the hosting preference from GitLab Pages to GitHub Pages, not the R1 product scope or release acceptance criteria.

## Intent and boundaries

Publish the R1 static app at an HTTPS GitHub Pages project URL so real phones can exercise the remaining browser matrix. The linked Git remote is `https://github.com/sarohari/FamilyVault.git`; the standard project-site path is `/FamilyVault/`. The pre-release site may be publicly accessible. The app continues to process records in the browser and to use user-selected local JSON/PDF downloads; hosting does not add accounts, record upload, encryption, or a backend. Never commit real records or secrets. Keep the existing R1 plaintext warnings and unresolved Safari/mobile/print gates visible.

## Approaches

1. **Selected: GitHub Actions builds Vite and publishes `dist/` to Pages.** This uses the existing source tree, `npm ci`, tests, TypeScript/build checks, and official Pages actions. The Vite production `base` is `/FamilyVault/`; local development retains `/`. Generated artifacts stay out of Git. The owner approved this approach and a public pre-release test site.
2. Publish generated files from a branch/folder. This requires tracking `dist/` or maintaining a separate generated branch, duplicates build output in Git, and makes source-to-site verification harder. Not selected.

## Deployment shape and acceptance

- Configure Pages **Source: GitHub Actions** in repository settings. The workflow must have minimum required Pages permissions and upload only the built `dist/` artifact. No paid service or new application dependency is required.
- Use a dedicated preview source branch for the pre-release deployment so this incomplete R1 implementation need not be merged into `main` just to test devices. A push to that branch runs the workflow and deploys the one Pages site. The approved plan used this branch; after R1 acceptance, decide whether to switch the trigger to `main`.
- A local production build must put the entry, JS/CSS, PDF chunk and font assets under `/FamilyVault/` and pass tests/typecheck. The published HTTPS URL must load those assets and run a synthetic create/save/PDF smoke check before it is reported as working. A successful workflow alone is not application acceptance.
- Record the exact Pages URL, workflow run, deployed commit, browser/device observations and any failure in the R1 browser matrix. Safari macOS, Android Chrome, iPhone Safari, print preview and other open gates remain release checks.
- GitHub Pages availability and settings were unverified at design time; [deployment evidence](../../validation/r1-browser-matrix.md) now records the actual workflow, environment-branch policy correction, public site, and synthetic smoke check. Future settings failures must still be recorded rather than silently changing hosting or paying for a service.

## Documentation consequences

Record the owner's GitHub choice in [the decision log](../../../DECISIONS.md), replace outdated GitLab preference/status language in [project context](../../../PROJECT_CONTEXT.md) and [architecture](../../../ARCHITECTURE.md), and revise the old R1 plan's Task 8 hosting references by an explicit amendment rather than rewriting its historical execution record. Keep [the nine-release roadmap](../../../ROADMAP.md) unchanged.

## Sources

- [Vite static deployment guide](https://vite.dev/guide/static-deploy.html) describes the project-site `base` and Pages workflow.
- [GitHub publishing-source guidance](https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site) describes Actions publication, repository-plan availability, and public visibility of Pages sites.

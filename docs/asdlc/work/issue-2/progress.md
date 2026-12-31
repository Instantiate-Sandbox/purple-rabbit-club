# Progress — issue #2

## Done
- Intake: issue rewritten, REQ-2 created.
- Clarify: round 1 answered; Definition of Ready met; REQ-2 set to ready.

## Resume here
Phase: implement. Read plan.md (9 tasks) and spec.md. Repo not onboarded; Task 1 creates .asdlc/repo.yaml.

## Spec phase
- spec.md written (25 acceptance criteria). Assumptions listed in spec Risks.
- Needs human (non-blocking): enable GitHub Pages source "GitHub Actions"; WebGL visual check needs browser.

## Plan phase
- plan.md written: 9 tasks, each ~1h with tests; AC coverage mapped at the end of the plan.

## Implement phase
- Task 1–4 done (scaffold, core logic, save, economy/care/unlocks). lint/typecheck/test/build pass.
- Change: the push of `.github/workflows/*` is rejected (app token lacks `workflows` permission). Workflow files are kept in `docs/asdlc/work/issue-2/workflows/` (deploy.yml, ci.yml); a person must copy them to `.github/workflows/`.
- Design choice: `reduce` also handles `buy` and `careAction` (auto-escape when care count reaches `careRequired`).
- Tasks 5–9 done: theme/contrast, menus, search/care/club scenes, App integration, README, verify.md. All checks pass.
- Needs human: see verify.md (copy workflows to .github/workflows; enable Pages; visual WebGL check).

## Verify phase
- Re-ran lint, typecheck, test, build fresh: all exit 0. verify.md AC mapping confirmed.
- Needs human: copy workflows to .github/workflows; enable Pages (GitHub Actions); visual WebGL check (no browser here).

## Resume here
Phase: review. Open PR from asdlc/issue-2.

## Review phase
- Per team feedback, review done in the foreground (no agent/background task). lint, typecheck, test (90 pass) and build re-run: all pass. Manual check: no network calls, footer link present, search cap 300 s.
- PR opened from asdlc/issue-2.
- Needs human: copy workflows to .github/workflows; enable Pages (GitHub Actions); visual WebGL check in a real browser.

## Implement phase (review feedback round)
- Reviewed independent notes. Removed feedback.md from the git index (harness file, not part of the PR).
- Not fixable here: `main` has `.github/workflows/pages.yml` that uploads the unbuilt root; deleting/replacing it and adding `deploy.yml`/`ci.yml` needs the `workflows` permission, which the push token lacks.
- Needs human: on merge, delete `.github/workflows/pages.yml` and copy `docs/asdlc/work/issue-2/workflows/{ci,deploy}.yml` to `.github/workflows/` (one deploy workflow only, avoids `pages` concurrency race); enable Pages (GitHub Actions); real-browser check of scenes (AC 4, 9, 20).
- Known minor gap accepted: reloading mid-search restarts that search timer (AC 17 deviation, noted in verify.md).

## Implement phase (team feedback round 2)
- Pulled branch: ci.yml and deploy.yml are in .github/workflows (added by a person); old pages.yml removed from main. I did not touch .github/workflows.
- Untracked feedback.md again (harness file). Removed parked workflow copies under docs/ are left as-is (harmless).
- lint, typecheck, test, build re-run locally: all pass. CI on PR #4 checked after push (see below).
- Needs human: enable Pages (GitHub Actions); real-browser check of scenes (AC 4, 9, 20) — listed in PR body.
- CI on PR #4 passes; merged main into branch (kept app CLAUDE.md/repo.yaml); PR body lists browser checks.

## Verify phase (round 2)
- lint, typecheck, test, build re-run fresh: all exit 0. CI on PR #4 passes.
- Needs human: enable Pages (GitHub Actions); real-browser check of scenes (AC 4, 9, 20).

## Implement phase (round 3)
- Removed stale parked workflow copies; fixed verify.md's stale "copy workflows" note. .github/workflows untouched. CI on PR #4 passes.
- Not changed: .asdlc/repo.yaml (kept as merged from main). Follow-up for AC 17 (reload mid-search restarts timer) to be filed by a person.
- Needs human: enable Pages (GitHub Actions); real-browser check of scenes (AC 4, 9, 20).

## Verify phase (round 3)
- lint, typecheck, test (90 pass), build re-run fresh: all exit 0. CI on PR #4 passes.
- Needs human: enable Pages (GitHub Actions); real-browser check of scenes (AC 4, 9, 20).

## Review phase (round 2)
- Branch up to date, .github/workflows untouched. CI on PR #4 passes. PR body lists browser checks.
- Needs human: enable Pages (GitHub Actions); real-browser check of scenes (AC 4, 9, 20).

## Implement phase (team feedback round 3)
- Restored main's full .asdlc/repo.yaml structure (stack [react], pnpm commands) and CLAUDE.md managed header + conventions with project sections added. .github/workflows untouched.

## Verify phase (round 4)
- lint, typecheck, test (90 pass), build re-run fresh: all exit 0. CI on PR #4 passes. .github/workflows untouched.
- Needs human: enable Pages (GitHub Actions); real-browser check of scenes (AC 4, 9, 20).

## Review phase (round 3)
- lint, typecheck, test (90 pass), build re-run: all exit 0. .github/workflows untouched. PR #4 CI was pending at check time.
- Needs human: enable Pages (GitHub Actions); real-browser check of scenes (AC 4, 9, 20).

## Release phase
- PR #4 merged 2026-12-31T02:55Z. No release PR open; repo has no tag/release flow (Pages deploy only).
- Deploy to GitHub Pages run 52889903914: success. Site: https://instantiate-sandbox.github.io/purple-rabbit-club/
- Tests: 90 pass (last verify). Coverage: min 0, not collected.
- Needs human: real-browser check of scenes (AC 4, 9, 20); follow-up issue for AC 17.

## Learn phase
- Wrote .asdlc/app/memory/workers-and-workflows.md; 2 gotchas added to CLAUDE.md; REQ-2 marked built.
- Needs human: real-browser check of scenes (AC 4, 9, 20); follow-up issue for AC 17.

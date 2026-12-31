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

# Progress: issue #7

## Resume here
- Phase done: clarify (round 1 answered, READY written in qa.md).
- Next: spec. Fix: catch toast "n of m rescued", visible "Leave party" button (outcome per rabbits home), auto-end when all caught, applies to all tiers.

## Plan phase
- plan.md written (4 tasks). Next: implement (inline).

## Implement phase
- Tasks 1-4 done (leaveClub reducer, ClubHud, ClubRun wiring, ClubMap stable placement, verify.md).

## Needs human
- Real 3D catch feel and toast/button layout over the canvas need a browser check (none in the worker).

## Verify phase
- install, lint, typecheck, test (153 pass), build all pass. verify.md updated. Browser check remains under Needs human.

## Review phase
- feedback.md (team): "release it, I'll test after rollout". Noted; browser check in Needs human is accepted by the team and will be tested post-release.
- Opening PR.

## Release phase
- PR #8 merged. No release-please/tag flow; release = GitHub Pages deploy on main.
- Deploy run succeeded: https://github.com/Instantiate-Sandbox/purple-rabbit-club/actions/runs/52903765306 (commit e4c1491).
- Tests: 153 pass (verify). Coverage min 0, no coverage artifact produced.
- Browser check of catch feel/toast layout remains with the team (post-rollout).

## Learn phase
- Memory written to .asdlc/app/memory/release-and-testing.md. No REQ file exists for issue 7, so nothing to mark built (PR #8).

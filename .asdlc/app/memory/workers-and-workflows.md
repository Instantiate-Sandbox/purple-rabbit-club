# Workers and workflows

Fact: The worker cannot create or change files under `.github/workflows/`. A person has to add CI and deploy workflows. Park drafts elsewhere only briefly, and remove them once the person has added the real ones.
Why: This cost about 3 rounds in issue #2 (parked copies, stale notes, and a `pages` concurrency race between two deploy workflows).
How to apply: Ask for the workflows in the first "Needs human" note. Keep one deploy workflow only. Never touch `.github/workflows` once a person owns it.

# Managed files on merge

Fact: Merging main into a feature branch can clobber `.asdlc/repo.yaml` and the managed header of `CLAUDE.md`.
Why: Round 3 of issue #2 had to restore main's stack and commands structure.
How to apply: After any merge from main, diff both files against main and keep main's structure, adding only project sections.

# No browser

Fact: WebGL scene behaviour (3D scenes) cannot be checked in the worker. List exact browser checks (acceptance criteria numbers) in the PR body.
Why: The same Needs human item (AC 4, 9, 20) was carried through every phase of issue #2.
How to apply: Write the checks once in the PR body, then reference them rather than re-deriving them.

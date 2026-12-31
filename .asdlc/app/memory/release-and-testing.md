# Release and testing notes

Release = GitHub Pages deploy from main; there is no tag or release-please flow.
Why: release phase found no tag workflow; the deploy run is the release evidence.
How to apply: in release, link the Pages deploy run instead of looking for a tag.

3D scene behaviour (catch feel, overlay layout) cannot be checked in the worker; scene is mocked in tests.
Why: no browsers available, so issue 7 shipped with a team post-rollout browser check.
How to apply: put logic in `src/logic/`, keep scene components thin, and list browser checks under Needs human early.

# Visual and touch checks need a human
Fact: Art, 3D scene and touch-pad behaviour can't be verified in the worker (no browser); tests are jsdom only, scene components mocked.
Why: Issue 5 shipped with visual/touch checks left under "Needs human".
How to apply: Keep visual logic in `src/logic` where testable, and list device checks in progress.md "Needs human" up front.

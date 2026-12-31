# Synthetic input events
Fact: On-screen touch controls that dispatch synthetic `keydown` events get read by `useInputMode` as real keyboard use and flip the UI to desktop mode (issue 5: Grab button hid the move pad).
Why: Input-mode detection listens to global key events and can't tell them from real ones.
How to apply: Tag synthetic events (ignored by useInputMode) or call the handler directly; add a test for any new touch control.

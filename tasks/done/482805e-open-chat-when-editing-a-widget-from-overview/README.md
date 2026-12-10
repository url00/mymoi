# Open chat when editing a widget from Overview

Concept ID `widget-edit-chat`.

Bring the chat panel into view when a user starts editing a widget from Overview.

## Source commits

- Upstream commit `482805e3392806c5d6219d9d3b1ca67f8adaf523`

## Implementation and verification

- [x] Implement the concept in the fork.
- [ ] Verify the behavior and record the result and fork commit here.

Overview now reveals chat after attaching the widget to the current draft. The existing chat helper opens floating chat in fullscreen and focuses the composer when chat is already visible or docked.

### Automated checks

- The docked and fullscreen widget-edit visual tests passed. The fullscreen test starts with a closed chat and checks that editing opens it with the existing draft text and widget attachment. Both tests ran in a disposable checkout using Chrome.
- The fullscreen regression failed against the original widget-edit handler because chat stayed closed.
- Typecheck, targeted formatting, and repository checks passed.

## Completion

Manually verified before committing the task.

Fork commit `75c07d53b6100c2bc8e5ebe30cc0a397b6150fec`.

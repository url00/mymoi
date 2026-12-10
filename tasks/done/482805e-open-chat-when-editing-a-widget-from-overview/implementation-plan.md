# Implementation plan

<!-- moi-sync-plan: b46464fcc025d02d3896f9896fa23c9f6afc20084adfc70a19c0c48ba5852a4d -->

## Scope

Bring over the behavior from upstream commit `482805e`. When a user chooses **Edit in chat** for a widget from Overview, reveal chat with the widget already attached to the current draft. Preserve the selected chat and any draft text.

## Approach

- In `client/features/workspace/workspace-content.tsx`, call the existing `openChat()` after `editWidget` stages the widget attachment. The fork already uses this helper for **New widget** and applet chat actions. It opens the floating chat in fullscreen and requests composer focus when chat is already visible or docked.
- Add a focused regression in `tests/visual/workspace.visual.ts` for editing from fullscreen Overview with chat closed. Keep the existing test that checks preservation of the current draft in the docked flow.
- Keep this scoped to revealing the draft. The user sends their own edit instructions from chat.

## Verification

- In the fullscreen visual test, confirm chat starts closed, choose the widget's **Edit in chat** action, and check that the floating panel opens with the selected widget attached. Confirm existing composer text survives and capture the opened state.
- Run the fullscreen regression and the existing docked widget-edit visual test, then run typecheck and the repository checks.
- Record results in the task README and leave the diff ready for manual verification in the synchronization planner.

# Implementation plan

<!-- moi-sync-plan: 9f86b0bf07090bc7d921ac8df88dc7849c9ad4f767432cd20a341d7496240e1e -->

## Scope

Apply the dependency-only change from upstream commit `169d73c`. The fork requests Hono `^4.13.7` and resolves Hono `4.13.7` directly plus `4.12.7` under the MCP SDK. Upstream raised its manifest range to `^4.13.24`, locked `4.13.24`, and removed the separate MCP SDK copy.

## Approach

- Update `package.json` to match the upstream Hono range and use Bun to update the fork's `bun.lock` with `4.13.24` as the resolved version.
- Check that the MCP SDK resolves to the same Hono copy. Review the lockfile diff for unrelated dependency churn before broadening the scope.
- The affected surfaces are the workspace API and middleware, harness and onboarding routes, and the Bun static-serving adapter. Expect changes in the manifest and lockfile. Bring any necessary compatibility edits back to the planning discussion.

## Verification

- Confirm the frozen lockfile installs and that the direct Hono and MCP SDK dependency paths resolve to `4.13.24`.
- Run the fork typecheck and existing API tests for harnesses, onboarding, workspace routing, views, and MCP with the file secret backend.
- Smoke-test app loading and static assets using a separate test instance if needed. Record the checks in the task README and leave the reviewed diff ready for manual verification in the planner.

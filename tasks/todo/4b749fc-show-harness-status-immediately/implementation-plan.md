# Implementation plan

<!-- moi-sync-plan: draft -->

## Scope

Adapt upstream commit `4b749fc` so a normal status read can use the last known available result while a stale result is checked in the background. Preserve the fork's separate shared-account and workspace readiness checks, including DeepSeek's workspace environment overrides.

## Approach

- In `server/harness/auth.ts`, use the upstream defaults of 60 seconds for an available result and up to 5 seconds for an unavailable or signed-out result. After 60 seconds, return the available snapshot immediately and share one background probe per cache key. Notify the client through the existing `harness:changed` event only if the background answer changes. Preserve the snapshot on an unexpected background probe error.
- Keep cold reads, stale unavailable reads, and explicit `?refresh=true` checks waiting for their probe. Preserve forced shell-path refresh and the existing login and invalidation behavior.
- In `server/api/harnesses.ts` and the workspace harness route in `server/api/index.ts`, return the newest result available when assembling the response. Read workspace cache results only when the route actually uses workspace readiness, so they cannot override the shared-account branch. Keep the model catalog load independent.
- In `server/web.ts`, start one background warm-up for each registered shared account after service startup. Reuse in-flight checks on the first request. Leave workspace-specific readiness on demand. Update the harness README to describe these behaviors.

## Verification

- Add deterministic tests for stale available answers returning before a held probe finishes, concurrent readers sharing the probe, changed and unchanged results, and failed background checks. Cover stale unavailable and explicit refresh paths.
- Verify the global and workspace API responses preserve their distinct readiness rules and account list. Update the known stale harness-status test expectation to include the fork's DeepSeek registration, with its readiness mocked as needed for repeatability.
- Run the focused harness store, harness API, and client status-event tests with the file secret backend where applicable, plus typecheck and repository checks. Record the results in the active task README for manual review.

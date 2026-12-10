# Update Hono to 4.13.24

Concept ID `hono-update`.

Review the upstream Hono dependency bump for the fork.

## Source commits

- Upstream commit `169d73c91c9a94840af14fadc5986d1f88bd7c32`

## Implementation and verification

- [x] Implement the concept in the fork.
- [ ] Verify the behavior and record the result and fork commit here.

`package.json` now requests Hono `^4.13.24`. `bun.lock` resolves it to `4.13.24` and removes the separate MCP SDK copy of `4.12.7`. The diff is limited to Hono entries in those two files.

### Automated checks

- A frozen Bun install passed in an isolated checkout. The fork and MCP SDK resolved the same installed Hono `4.13.24`.
- Typecheck and the production client build passed. An in-process smoke check served the built HTML and a JavaScript asset with the expected content types and cache headers.
- The six targeted API suites reported 63 passes and one failure. The harness-status test at `server/api/harnesses.test.ts:266` expects a list without `deepseek`. The same assertion failed with the original Hono `4.13.7` lockfile.

## Completion

Manually verified before committing the task.

Fork commit `521523c723ad151bfcf76efd8f86ae372507976c`.

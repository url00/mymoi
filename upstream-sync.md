# Upstream synchronization

This ledger records which upstream Moi commits have been reviewed and which ideas were brought into `mymoi`.

## Imported history

Imported through `c12dad15ae8d581e93c69d1242cf337fbda901f5` (Moi v0.16.0).

This commit and its ancestors are shared by `mymoi` and the upstream checkout. The synchronization planner starts after this commit.

## Recording a completed review

After deciding the outcome of every relevant idea in an upstream commit, add one row for that commit in the table below. Keep the full upstream commit hash in the first column. Use **Included** if all relevant ideas made it into the fork, **Partial** if some made it in, or **Ignored** if all were declined. Name the included and declined ideas and reference the fork commits that implemented the included ideas. If several upstream commits contributed to one idea, record a decision for each upstream commit.

The planner skips every commit in the table on future synchronizations. Leave a commit out of the table while any of its ideas are still pending. Saving a synchronization adds an **Ignored** row for each commit whose concepts are all ignored and creates [tasks](tasks/README.md) for included ideas. Record included commits here after the associated work has been verified.

## Reviewed upstream commits

| Upstream commit                            | Decision | Included ideas and fork commits                                                            | Declined ideas                                      |
| ------------------------------------------ | -------- | ------------------------------------------------------------------------------------------ | --------------------------------------------------- |
| `64b6403116978f2b3c19b541908f431c4ddcbfb2` | Ignored  | —                                                                                          | Load Cloudflare Access identity with startup config |
| `2f3b94932d126e7d19146374972ce720c154f0f2` | Ignored  | —                                                                                          | Track demo setup and sign-in interactions           |
| `52f9ed2770ceea79674cc04ee6a9285656ab6c8d` | Ignored  | —                                                                                          | Document live agent use on Capy machines            |
| `a35796b82dac07821f88300ef5958b2e4b05e3c9` | Ignored  | —                                                                                          | Resolve the cross-spawn release audit finding       |
| `169d73c91c9a94840af14fadc5986d1f88bd7c32` | Included | Update Hono to 4.13.24 (`521523c723ad151bfcf76efd8f86ae372507976c`)                        | —                                                   |
| `482805e3392806c5d6219d9d3b1ca67f8adaf523` | Included | Open chat when editing a widget from Overview (`75c07d53b6100c2bc8e5ebe30cc0a397b6150fec`) | —                                                   |

## Ignored concepts

The planner writes to this table when a concept is dropped into **Ignore permanently**. This records the decision for that concept while keeping its source commits open for any other ideas they contain. Dragging the concept out of that lane before saving removes its entry. If a source commit would supply both included and ignored concepts, resolve the conflict in the planner before saving.

| Concept ID             | Concept                                             | Upstream commits                           |
| ---------------------- | --------------------------------------------------- | ------------------------------------------ |
| `startup-identity`     | Load Cloudflare Access identity with startup config | `64b6403116978f2b3c19b541908f431c4ddcbfb2` |
| `cross-spawn-audit`    | Resolve the cross-spawn release audit finding       | `a35796b82dac07821f88300ef5958b2e4b05e3c9` |
| `capy-docs`            | Document live agent use on Capy machines            | `52f9ed2770ceea79674cc04ee6a9285656ab6c8d` |
| `demo-instrumentation` | Track demo setup and sign-in interactions           | `2f3b94932d126e7d19146374972ce720c154f0f2` |

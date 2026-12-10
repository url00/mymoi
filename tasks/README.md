# Upstream sync tasks

Save a synchronization from the Moi planner to create one folder per included concept in `todo/`. Each folder starts with the short hash of a source commit. Its README lists the concept and every source commit to consult.

1. In **Run this synchronization**, choose a queued task and select **Discuss implementation plan** to prepare the planning chat. Discuss what will be affected, how the change will work in the fork, and how to verify it. The task stays in `todo/` during planning.
2. Record the agreed plan in the task’s planning notes and select **Accept and save plan**. The runner keeps the notes in `implementation-plan.md` in that task’s folder. Edits to accepted notes require fresh acceptance.
3. Select **Start implementation in chat**. The planner moves the folder to `doing/`, records a review baseline, and attaches instructions that reference the accepted plan. Keep one active task at a time. Follow the plan and record implementation progress and checks in the task README.
4. Review the changed files in the planner and manually verify the behavior. Confirm verification and select **Commit verified task**. The planner commits the reviewed files, records the commit in the task README, and moves the folder to `done/`. It updates [the upstream ledger](../upstream-sync.md) when every concept from a source commit has been resolved.

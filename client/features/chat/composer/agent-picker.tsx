import { useAppConfig } from '@/client/api/app-config'
import { Button } from '@/client/components/ui/button'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuLabel,
  DropdownMenuGroup,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuTrigger
} from '@/client/components/ui/dropdown-menu'
import { harnessLabel } from '@/client/features/harness/harness-presentation'
import { useChangeWorkspaceHarness } from '@/client/features/workspace/api'
import { useWorkspaceLayoutCtx } from '@/client/features/workspace/workspace-layout-context'
import { useLive } from '../chat-store'

// Agents own a workspace's history and runtime. Use the same transition as
// settings so switching here cannot send an existing chat to the wrong agent.
export function AgentPicker() {
  const { workspaceId, harness } = useWorkspaceLayoutCtx()
  const { demo } = useAppConfig()
  const change = useChangeWorkspaceHarness(workspaceId)
  const active = useLive(state =>
    Object.entries(state.activity).some(
      ([key, activity]) => key.startsWith(`${workspaceId}:`) && activity !== 'idle'
    )
  )
  const current = harness ?? 'claude-code'
  if (current === 'hermes' || current === 'openclaw') return null
  return (
    <div className="flex min-w-0 flex-col">
      <DropdownMenu>
        <DropdownMenuTrigger
          render={
            <Button
              variant="ghost"
              className="px-2 text-muted-foreground"
              aria-label={`Workspace agent: ${harnessLabel[current]}`}
              disabled={demo || active || change.isPending}
            >
              {harnessLabel[current]}
            </Button>
          }
        />
        <DropdownMenuContent align="end" side="top">
          <DropdownMenuGroup>
            <DropdownMenuLabel>Agent for this workspace</DropdownMenuLabel>
          </DropdownMenuGroup>
          <DropdownMenuRadioGroup value={current} onValueChange={value => change.mutate(value)}>
            {(['claude-code', 'codex', 'deepseek'] as const).map(option => (
              <DropdownMenuRadioItem key={option} value={option} closeOnClick>
                {harnessLabel[option]}
              </DropdownMenuRadioItem>
            ))}
          </DropdownMenuRadioGroup>
        </DropdownMenuContent>
      </DropdownMenu>
      {change.error && (
        <p role="alert" className="text-xs text-destructive">
          {change.error.message}
        </p>
      )}
    </div>
  )
}

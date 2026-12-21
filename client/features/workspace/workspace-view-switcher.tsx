import { IconChevronDown, IconX } from '@tabler/icons-react'

import { Button } from '@/client/components/ui/button'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger
} from '@/client/components/ui/dropdown-menu'
import type { WorkspaceTabId } from '@/lib/types'

import { WorkspaceTabIcon } from './workspace-tab-icon'
import type { CreateWorkspaceTabItem, WorkspaceTabItem } from './workspace-tab-items'

type WorkspaceViewSwitcherProps = {
  tabs: WorkspaceTabItem[]
  active: WorkspaceTabId
  createItems: CreateWorkspaceTabItem[]
  onSelect: (tab: WorkspaceTabId) => void
  onClose: (tab: WorkspaceTabId) => void
}

const needsAttention = (tab: WorkspaceTabItem) => Boolean(tab.needsAttention && !tab.loading)

// The tab strip collapsed into one dropdown, for screens too narrow to show the
// open tabs side by side. It also lists what the strip keeps under "Create tab".
export function WorkspaceViewSwitcher({
  tabs,
  active,
  createItems,
  onSelect,
  onClose
}: WorkspaceViewSwitcherProps) {
  const activeTab = tabs.find(tab => tab.key === active)
  const label = activeTab?.label ?? 'Views'
  const attentionElsewhere = tabs.some(tab => tab.key !== active && needsAttention(tab))

  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        render={
          <Button
            type="button"
            variant="ghost"
            size="sm"
            aria-label={`Switch view, current: ${label}${attentionElsewhere ? ', another view needs attention' : ''}`}
            className="max-w-full min-w-0 shrink bg-accent text-accent-foreground"
          >
            {activeTab && <WorkspaceTabIcon tab={activeTab} />}
            <span className="truncate">{label}</span>
            {attentionElsewhere && (
              <span aria-hidden="true" className="size-1.5 shrink-0 rounded-full bg-primary" />
            )}
            <IconChevronDown data-icon="inline-end" stroke={1.75} />
          </Button>
        }
      />
      <DropdownMenuContent align="start" className="w-64 max-w-(--available-width)">
        <DropdownMenuRadioGroup value={active} onValueChange={onSelect}>
          {tabs.map(tab => (
            <div key={tab.key} role="presentation" className="flex items-center gap-1">
              <DropdownMenuRadioItem
                value={tab.key}
                closeOnClick
                aria-label={needsAttention(tab) ? `${tab.label}: needs attention` : tab.label}
                className="min-w-0 flex-1 py-2 font-medium"
              >
                <WorkspaceTabIcon tab={tab} />
                <span className="truncate">{tab.label}</span>
              </DropdownMenuRadioItem>
              {/* Keeps its slot when a tab can't close, so the checks line up. */}
              <div role="presentation" className="size-9 shrink-0">
                {tab.closable && (
                  <DropdownMenuItem
                    closeOnClick={false}
                    onClick={() => onClose(tab.key)}
                    aria-label={`Close ${tab.label}`}
                    className="size-full justify-center p-0 text-muted-foreground"
                  >
                    <IconX stroke={1.75} />
                  </DropdownMenuItem>
                )}
              </div>
            </div>
          ))}
        </DropdownMenuRadioGroup>
        {createItems.length > 0 && (
          <>
            <DropdownMenuSeparator />
            <DropdownMenuGroup>
              {createItems.map(item => (
                <DropdownMenuItem
                  key={item.key}
                  onClick={item.onClick}
                  className="py-2 font-medium"
                >
                  <item.Icon stroke={1.75} />
                  <span className="truncate">{item.label}</span>
                </DropdownMenuItem>
              ))}
            </DropdownMenuGroup>
          </>
        )}
      </DropdownMenuContent>
    </DropdownMenu>
  )
}

import { Spinner } from '@/client/components/ui/spinner'
import { cn } from '@/client/lib/cn'

import type { WorkspaceTabItem } from './workspace-tab-items'

type WorkspaceTabIconProps = {
  tab: WorkspaceTabItem
}

// A tab's icon with its status: a spinner while it runs, a dot when it needs attention.
export function WorkspaceTabIcon({ tab }: WorkspaceTabIconProps) {
  if (tab.loading) return <Spinner data-icon="inline-start" className="shrink-0" />

  return (
    <span
      className="relative size-4 shrink-0"
      title={tab.needsAttention ? 'Needs attention' : undefined}
    >
      <tab.Icon
        data-icon="inline-start"
        stroke={1.75}
        className={cn(
          'size-4',
          tab.needsAttention &&
            '[mask-image:radial-gradient(circle_at_calc(100%_-_0.1875rem)_0.1875rem,transparent_0.3125rem,black_0.3125rem)]'
        )}
      />
      {tab.needsAttention && (
        <span
          aria-hidden="true"
          className="absolute top-0 right-0 size-1.5 rounded-full bg-primary"
        />
      )}
    </span>
  )
}

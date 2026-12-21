import type { Icon as TabIcon } from '@tabler/icons-react'

import type { WorkspaceTabId } from '@/lib/types'

export type WorkspaceTabItem = {
  key: WorkspaceTabId
  Icon: TabIcon
  label: string
  closable?: boolean
  reorderable?: boolean
  loading?: boolean
  needsAttention?: boolean
}

export type CreateWorkspaceTabItem = {
  key: string
  Icon: TabIcon
  label: string
  onClick: () => void
}

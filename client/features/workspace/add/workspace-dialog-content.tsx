import type { ReactNode } from 'react'

import { DialogContent } from '@/client/components/ui/dialog'

type WorkspaceDialogContentProps = {
  children: ReactNode
  showCloseButton?: boolean
}

export function WorkspaceDialogContent({
  children,
  showCloseButton = true
}: WorkspaceDialogContentProps) {
  return (
    <DialogContent
      showCloseButton={showCloseButton}
      className="block w-max overflow-y-auto p-6 sm:max-w-[calc(100%-2rem)]"
    >
      {children}
    </DialogContent>
  )
}

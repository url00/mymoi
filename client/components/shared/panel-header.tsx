import { createContext, useContext } from 'react'
import type { ReactNode } from 'react'

import { createPortal } from 'react-dom'

import { cn } from '@/client/lib/cn'

// The shell's top bar on narrow screens. While it offers a slot, the panel's
// header renders there, so a page never stacks two bars.
export const TopBarSlotContext = createContext<HTMLElement | undefined>(undefined)

export function PanelHeader({ children }: { children?: ReactNode }) {
  const topBarSlot = useContext(TopBarSlotContext)
  if (topBarSlot) return createPortal(children, topBarSlot)

  return (
    <header
      className={cn(
        '@container relative flex shrink-0 items-center gap-1 py-2 pr-3 pl-4',
        // Header bottom border that overflows the tab content and contrasts with it
        'before:absolute before:top-full before:left-0 before:h-px before:w-full before:bg-border'
      )}
    >
      {children}
    </header>
  )
}

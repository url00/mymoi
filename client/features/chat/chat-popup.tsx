import { useCallback, useEffect, useRef, useState } from 'react'
import type { ComponentProps, ReactNode } from 'react'

import { motion } from 'motion/react'
import { Resizable } from 'react-resizable'

import { AgentBlobatar } from '@/client/components/shared/agent-blobatar'
import { Popover, PopoverContent, PopoverTrigger } from '@/client/components/ui/popover'
import { cn } from '@/client/lib/cn'
import { useWorkspaceUi } from '@/client/features/workspace/workspace-preferences'
import type { AgentTheme } from '@/lib/types'

type ChatPopupProps = {
  agent: AgentTheme
  loading: boolean
  open: boolean
  onOpenChange: (open: boolean) => void
  onOpenChangeComplete: (open: boolean) => void
  children: (onClose: () => void) => ReactNode
}

// The on-screen keyboard on iOS shrinks the visual viewport but not the layout
// viewport that fixed elements and Base UI positioners use, so a panel pinned
// to the bottom of the screen ends up behind the keyboard. Publish the visible
// area as CSS variables on <html> for the `visual-viewport-sheet` utilities.
// A keyboard taller than this is taken to be open; browser chrome changes less.
const KEYBOARD_THRESHOLD_PX = 120

function useVisualViewportVars(enabled: boolean) {
  useEffect(() => {
    const viewport = window.visualViewport
    if (!enabled || !viewport) return
    const root = document.documentElement

    const update = () => {
      root.style.setProperty('--visual-viewport-height', `${viewport.height}px`)
      root.style.setProperty('--visual-viewport-top', `${viewport.offsetTop}px`)
      const keyboardOpen = window.innerHeight - viewport.height > KEYBOARD_THRESHOLD_PX
      root.toggleAttribute('data-keyboard-open', keyboardOpen)
    }

    update()
    viewport.addEventListener('resize', update)
    viewport.addEventListener('scroll', update)
    return () => {
      viewport.removeEventListener('resize', update)
      viewport.removeEventListener('scroll', update)
      root.style.removeProperty('--visual-viewport-height')
      root.style.removeProperty('--visual-viewport-top')
      root.removeAttribute('data-keyboard-open')
    }
  }, [enabled])
}

export function ChatPopup({
  agent,
  loading,
  open,
  onOpenChange,
  onOpenChangeComplete,
  children
}: ChatPopupProps) {
  const popupRef = useRef<HTMLDivElement>(null)
  const [layout, setLayout] = useWorkspaceUi()
  const popupChatWidth = layout.popupChatWidth
  const setPopupChatWidth = (popupChatWidth: number) => setLayout({ popupChatWidth })
  const [size, setSize] = useState({ width: popupChatWidth, min: 0, max: popupChatWidth })
  useVisualViewportVars(open)

  const setPopupRef = useCallback(
    (popup: HTMLDivElement | null) => {
      popupRef.current = popup
      if (!popup) return
      popup.style.setProperty('--chat-popup-width', `${popupChatWidth}px`)
      // Report the rendered width, including viewport clamping of the saved preference.
      const observer = new ResizeObserver(([entry]) => {
        if (!entry) return
        const { minWidth, maxWidth } = getComputedStyle(popup)
        setSize({
          width: Math.round(entry.contentRect.width),
          min: parseFloat(minWidth),
          max: parseFloat(maxWidth)
        })
      })
      observer.observe(popup)
      return () => {
        observer.disconnect()
        popupRef.current = null
      }
    },
    [popupChatWidth]
  )

  const resize = (width: number) => {
    if (!popupRef.current) return
    const { minWidth, maxWidth } = getComputedStyle(popupRef.current)
    setPopupChatWidth(
      Math.round(Math.min(parseFloat(maxWidth), Math.max(parseFloat(minWidth), width)))
    )
  }
  const onClose = () => onOpenChange(false)
  const handleOpenChange: NonNullable<ComponentProps<typeof Popover>['onOpenChange']> = (
    nextOpen,
    eventDetails
  ) => {
    // Applet actions move focus outside before their click handler runs.
    // Keep chat open so adding context only refocuses the existing composer.
    if (
      !nextOpen &&
      (eventDetails.reason === 'outside-press' || eventDetails.reason === 'focus-out')
    ) {
      eventDetails.cancel()
      return
    }
    onOpenChange(nextOpen)
  }

  return (
    <Popover
      open={open}
      onOpenChange={handleOpenChange}
      onOpenChangeComplete={onOpenChangeComplete}
    >
      {/* Floating over a themed workspace — use the card pair so it stays
          legible regardless of the active theme background. */}
      <PopoverTrigger
        render={
          <div className="fixed right-[calc(0.75rem+env(safe-area-inset-right))] bottom-[calc(0.75rem+env(safe-area-inset-bottom))]">
            <motion.div
              variants={{
                from: { opacity: 0, scale: 0.8, filter: 'blur(4px)' },
                to: { opacity: 1, scale: 1, filter: 'blur(0px)' },
                invisible: { opacity: 0, scale: 1, filter: 'blur(4px)' }
              }}
              initial="from"
              animate={open ? 'invisible' : 'to'}
              transition={{ type: 'spring', duration: 0.3, delay: 0.2, bounce: 0 }}
            >
              <button
                type="button"
                className="group block cursor-pointer p-0 drop-shadow-[0_0_4px_var(--background)] outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
                aria-label="Agent"
              >
                <AgentBlobatar
                  preset={agent}
                  color="primary"
                  animated={loading}
                  size={loading ? 80 : 64}
                  expression={loading ? 'thinking' : undefined}
                  className={cn(
                    'drop-shadow-md drop-shadow-primary/25',
                    'group-hover:drop-shadow-lg group-hover:drop-shadow-primary/40',
                    'transition-[width,height,filter] duration-300 ease-in-out motion-reduce:transition-none'
                  )}
                />
              </button>
            </motion.div>
          </div>
        }
      />
      <Resizable
        axis="x"
        width={size.width}
        height={0}
        resizeHandles={['w']}
        minConstraints={[size.min, 0]}
        maxConstraints={[size.max, 0]}
        onResize={(_event, { size }) =>
          popupRef.current?.style.setProperty('--chat-popup-width', `${Math.round(size.width)}px`)
        }
        onResizeStop={(_event, { size }) => setPopupChatWidth(Math.round(size.width))}
        handle={
          <div
            role="separator"
            aria-label="Resize chat popup"
            aria-orientation="vertical"
            aria-valuemin={size.min}
            aria-valuemax={size.max}
            aria-valuenow={size.width}
            aria-valuetext={`${size.width} pixels wide`}
            tabIndex={0}
            className="absolute inset-y-6 -left-1 w-2 cursor-ew-resize touch-none rounded-full outline-none focus-visible:ring-3 focus-visible:ring-ring/50 max-sm:hidden"
            onKeyDown={event => {
              const width = popupRef.current?.offsetWidth ?? popupChatWidth
              const step = event.shiftKey ? 32 : 16
              if (event.key === 'ArrowLeft') resize(width + step)
              else if (event.key === 'ArrowRight') resize(width - step)
              else if (event.key === 'Home') resize(-Infinity)
              else if (event.key === 'End') resize(Infinity)
              else return
              event.preventDefault()
            }}
          />
        }
      >
        <PopoverContent
          ref={setPopupRef}
          side="top"
          sideOffset={({ anchor }) => -anchor.height}
          align="end"
          // Phones: fill the visible area above the keyboard instead of
          // hanging off the trigger, whose corner the keyboard covers.
          positionerClassName="max-sm:visual-viewport-sheet"
          className="relative flex h-[calc(100dvh-8rem)] w-(--chat-popup-width) max-w-[calc(100vw-1.5rem)] min-w-[min(440px,calc(100vw-1.5rem))] flex-col gap-0 rounded-3xl p-0 transition-[opacity,transform] max-sm:h-visual-viewport-sheet"
          keepMounted
        >
          {children(onClose)}
        </PopoverContent>
      </Resizable>
    </Popover>
  )
}

import type { ReactNode } from 'react'

import { motion } from 'motion/react'

import { GridLayout, type Layout, useContainerWidth, verticalCompactor } from 'react-grid-layout'
import 'react-grid-layout/css/styles.css'
import 'react-resizable/css/styles.css'

import { appletId } from '@/client/features/applets/applet-cache'

import { packItems, packNarrowItems } from './grid'
import type { GridPosition, PositionedGridItem } from './grid'
import { WidgetFrame } from './widget-frame'

const EMPTY_STATE_ID = 'moi:empty-state'
// Tailwind's `@lg`, which the header and the hidden panel switch on too.
const NARROW_GRID_WIDTH = 512
const WIDGET_LAYOUT_TRANSITION = { type: 'spring', duration: 0.35, bounce: 0 } as const

export type WidgetCanvasProps = {
  items: PositionedGridItem[]
  customizing?: boolean
  header: ReactNode
  emptyState?: ReactNode
  bottomInset?: number
  renderItem: (id: string) => ReactNode
  onMove?: (positions: GridPosition[]) => void
  onEdit?: (id: string) => void
  onRemove?: (id: string) => void
}

type WidgetGridProps = {
  items: PositionedGridItem[]
  customizing?: boolean
  emptyState?: ReactNode
  renderItem: (id: string) => ReactNode
  onMove?: (positions: GridPosition[]) => void
  onEdit?: (id: string) => void
  onRemove?: (id: string) => void
}

function WidgetGrid({
  items,
  customizing,
  emptyState,
  renderItem,
  onMove,
  onEdit,
  onRemove
}: WidgetGridProps) {
  const { width, containerRef, mounted } = useContainerWidth({ measureBeforeMount: true })
  const narrow = width < NARROW_GRID_WIDTH
  const cols = narrow ? 2 : 4
  const layout = narrow ? packNarrowItems(items) : packItems(items)

  const gridLayout: Layout = emptyState
    ? [
        ...layout,
        {
          i: EMPTY_STATE_ID,
          x: 0,
          y: layout.reduce((bottom, item) => Math.max(bottom, item.y + item.h), 0),
          w: cols,
          h: 1,
          static: true
        }
      ]
    : layout

  return (
    <div ref={containerRef} className="w-full">
      {mounted && (
        <GridLayout
          width={width}
          layout={gridLayout}
          gridConfig={{ cols, rowHeight: 160, margin: [8, 8], containerPadding: [0, 0] }}
          // Dragging saves positions, and narrow ones don't fit the wide grid.
          dragConfig={{ enabled: !!customizing && !narrow }}
          resizeConfig={{ enabled: false }}
          compactor={verticalCompactor}
          onDragStop={next =>
            onMove?.(
              next.filter(item => item.i !== EMPTY_STATE_ID).map(({ i, x, y }) => ({ id: i, x, y }))
            )
          }
        >
          {layout.map(item => (
            <div key={item.i}>
              <motion.div
                layoutId={item.i}
                data-applet-thumbnail={appletId('widgets', item.i)}
                className="size-full"
                transition={WIDGET_LAYOUT_TRANSITION}
              >
                <WidgetFrame
                  customizing={customizing}
                  widgetId={item.i}
                  onEdit={onEdit}
                  onRemove={onRemove ? () => onRemove(item.i) : undefined}
                >
                  {renderItem(item.i)}
                </WidgetFrame>
              </motion.div>
            </div>
          ))}
          {emptyState && (
            <div key={EMPTY_STATE_ID}>
              <motion.div layout className="size-full" transition={WIDGET_LAYOUT_TRANSITION}>
                {emptyState}
              </motion.div>
            </div>
          )}
        </GridLayout>
      )}
    </div>
  )
}

export function WidgetCanvas({
  items,
  customizing,
  header,
  emptyState,
  bottomInset = 0,
  renderItem,
  onMove,
  onEdit,
  onRemove
}: WidgetCanvasProps) {
  return (
    <div className="size-full overflow-y-auto p-4">
      <div className="@container mx-auto w-full max-w-(--column-w)">
        <div className="pt-4 pb-6 @lg:h-32 @lg:py-0">{header}</div>
      </div>
      <motion.div
        className="mx-auto flex min-h-0 w-full max-w-(--column-w) flex-col gap-2"
        animate={{ marginBottom: bottomInset }}
        transition={{ type: 'spring', duration: 0.3, bounce: 0 }}
      >
        {(items.length > 0 || emptyState) && (
          <WidgetGrid
            items={items}
            customizing={customizing}
            emptyState={emptyState}
            renderItem={renderItem}
            onMove={onMove}
            onEdit={onEdit}
            onRemove={onRemove}
          />
        )}
      </motion.div>
    </div>
  )
}

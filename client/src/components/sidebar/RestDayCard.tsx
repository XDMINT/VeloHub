import { Coffee, GripVertical, X } from 'lucide-react'
import { useSortable } from '@dnd-kit/sortable'
import { CSS } from '@dnd-kit/utilities'
import { formatDateShort } from '@/lib/format'

interface Props {
  date: string
  /** Prefixed DnD-ID, z.B. "restday-2025-07-15" */
  dndId: string
  fullCardDrag?: boolean
  onRemove: () => void
}

export function RestDayCard({ date, dndId, fullCardDrag = false, onRemove }: Props) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } =
    useSortable({ id: dndId })

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.4 : 1,
  }

  return (
    <div
      ref={setNodeRef}
      style={style}
      {...(fullCardDrag ? attributes : {})}
      {...(fullCardDrag ? listeners : {})}
    >
      <div className="relative w-full flex items-center gap-1.5 p-2 pl-3 rounded-lg text-xs bg-muted/35 border border-border">
        <span aria-hidden className="absolute left-1 top-1 bottom-1 w-1 rounded-full bg-amber-500/70" />
        {/* Drag-Handle */}
        <span
          {...(!fullCardDrag ? attributes : {})}
          {...(!fullCardDrag ? listeners : {})}
          className="cursor-grab active:cursor-grabbing text-muted-foreground/30 hover:text-muted-foreground shrink-0 touch-none p-1 -m-1"
          onClick={(e) => e.stopPropagation()}
        >
          <GripVertical className="h-3.5 w-3.5" />
        </span>

        <Coffee className="h-3 w-3 text-foreground/80 shrink-0" />
        <span className="font-medium text-foreground">Ruhetag</span>
        <span className="text-muted-foreground ml-0.5">
          {formatDateShort(date)}
        </span>

        {/* Löschen */}
        <button
          className="ml-auto text-muted-foreground/70 hover:text-destructive touch-none"
          onClick={(e) => {
            e.stopPropagation()
            onRemove()
          }}
        >
          <X className="h-3 w-3" />
        </button>
      </div>
    </div>
  )
}


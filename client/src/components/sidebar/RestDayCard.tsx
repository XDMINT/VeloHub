import { Coffee, GripVertical, X } from 'lucide-react'
import { useSortable } from '@dnd-kit/sortable'
import { CSS } from '@dnd-kit/utilities'
import { formatDateShort } from '@/lib/format'

interface Props {
  date: string
  /** Prefixed DnD-ID, z.B. "restday-2025-07-15" */
  dndId: string
  onRemove: () => void
}

export function RestDayCard({ date, dndId, onRemove }: Props) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } =
    useSortable({ id: dndId })

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.4 : 1,
  }

  return (
    <div ref={setNodeRef} style={style}>
      <div className="w-full flex items-center gap-1.5 p-2 rounded-lg text-xs bg-amber-50 dark:bg-amber-950/30 border border-amber-200/60">
        {/* Drag-Handle */}
        <span
          {...attributes}
          {...listeners}
          className="cursor-grab active:cursor-grabbing text-muted-foreground/30 hover:text-muted-foreground shrink-0 touch-none p-1 -m-1"
          onClick={(e) => e.stopPropagation()}
        >
          <GripVertical className="h-3.5 w-3.5" />
        </span>

        <Coffee className="h-3 w-3 text-amber-600 dark:text-amber-400 shrink-0" />
        <span className="font-medium text-amber-700 dark:text-amber-400">Ruhetag</span>
        <span className="text-amber-600/70 dark:text-amber-500/70 ml-0.5">
          {formatDateShort(date)}
        </span>

        {/* Löschen */}
        <button
          className="ml-auto text-amber-500/50 hover:text-destructive touch-none"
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


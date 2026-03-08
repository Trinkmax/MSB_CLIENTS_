import { Badge } from "@/components/ui/badge"
import { cn } from "@/lib/utils"
import type { OccupancyLevel } from "@/lib/types/database"

const config: Record<OccupancyLevel, { label: string; className: string }> = {
  baja: {
    label: "Baja",
    className: "bg-emerald-500/15 text-emerald-400 border-emerald-500/30",
  },
  media: {
    label: "Media",
    className: "bg-amber-500/15 text-amber-400 border-amber-500/30",
  },
  alta: {
    label: "Alta",
    className: "bg-red-500/15 text-red-400 border-red-500/30",
  },
}

export function OccupancyBadge({ level }: { level: OccupancyLevel }) {
  const { label, className } = config[level] ?? config.baja

  return (
    <Badge variant="outline" className={cn("text-xs font-semibold", className)}>
      {label}
    </Badge>
  )
}

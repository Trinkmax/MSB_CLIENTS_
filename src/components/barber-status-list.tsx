"use client"

import { Badge } from "@/components/ui/badge"
import { cn, formatWaitTime } from "@/lib/utils"
import type { Staff, QueueEntry } from "@/lib/types/database"

interface Props {
  barbers: Staff[]
  queueEntries: QueueEntry[]
  barberAvgMinutes: Record<string, number>
}

function getBarberStats(
  barber: Staff,
  entries: QueueEntry[],
  avgMap: Record<string, number>
) {
  const avg = avgMap[barber.id] ?? avgMap.__fallback ?? 25
  const waiting = entries.filter(
    (e) => e.barber_id === barber.id && e.status === "waiting"
  ).length
  const attending = entries.some(
    (e) => e.barber_id === barber.id && e.status === "in_progress"
  )
  const totalLoad = waiting + (attending ? 1 : 0)
  const eta = Math.round(totalLoad * avg)

  let status: "available" | "occupied" | "has_queue"
  if (attending) {
    status = waiting > 0 ? "has_queue" : "occupied"
  } else {
    status = waiting > 0 ? "has_queue" : "available"
  }

  return { waiting, attending, totalLoad, eta, avg, status }
}

const statusConfig = {
  available: {
    label: "Libre",
    className: "bg-emerald-500/15 text-emerald-400 border-emerald-500/30",
  },
  occupied: {
    label: "Atendiendo",
    className: "bg-blue-500/15 text-blue-400 border-blue-500/30",
  },
  has_queue: {
    label: "Con cola",
    className: "bg-amber-500/15 text-amber-400 border-amber-500/30",
  },
}

function getLoadColor(totalLoad: number) {
  if (totalLoad === 0) return "bg-emerald-500"
  if (totalLoad <= 2) return "bg-amber-500"
  return "bg-red-500"
}

export function BarberStatusList({
  barbers,
  queueEntries,
  barberAvgMinutes,
}: Props) {
  const maxLoad = Math.max(
    1,
    ...barbers.map(
      (b) => getBarberStats(b, queueEntries, barberAvgMinutes).totalLoad
    )
  )

  return (
    <div className="space-y-2.5">
      {barbers.map((barber) => {
        const stats = getBarberStats(barber, queueEntries, barberAvgMinutes)
        const cfg = statusConfig[stats.status]
        const loadPct = Math.min(100, (stats.totalLoad / Math.max(maxLoad, 4)) * 100)

        return (
          <div
            key={barber.id}
            className="rounded-xl border border-border bg-card p-3.5 space-y-2.5"
          >
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-full bg-muted text-sm font-bold">
                  {barber.full_name.charAt(0).toUpperCase()}
                </div>
                <div>
                  <p className="font-medium text-sm">{barber.full_name}</p>
                  <p className="text-xs text-muted-foreground">
                    {stats.attending && "Atendiendo 1 persona"}
                    {stats.attending && stats.waiting > 0 && " · "}
                    {stats.waiting > 0 &&
                      `${stats.waiting} ${stats.waiting === 1 ? "persona espera" : "personas esperan"}`}
                    {!stats.attending && stats.waiting === 0 && "Sin espera"}
                  </p>
                </div>
              </div>
              <Badge variant="outline" className={cn("text-xs", cfg.className)}>
                {cfg.label}
              </Badge>
            </div>

            {/* Load bar */}
            <div className="space-y-1">
              <div className="flex items-center justify-between text-xs text-muted-foreground">
                <span>
                  {stats.totalLoad}{" "}
                  {stats.totalLoad === 1 ? "persona" : "personas"} en total
                </span>
                <span className="font-medium text-foreground">
                  {formatWaitTime(stats.eta)}
                </span>
              </div>
              <div className="h-2 w-full rounded-full bg-muted overflow-hidden">
                <div
                  className={cn(
                    "h-full rounded-full transition-all duration-500",
                    getLoadColor(stats.totalLoad)
                  )}
                  style={{ width: `${loadPct}%` }}
                />
              </div>
            </div>
          </div>
        )
      })}
    </div>
  )
}

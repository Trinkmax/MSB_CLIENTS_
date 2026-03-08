"use client"

import { useState } from "react"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { cn, formatWaitTime } from "@/lib/utils"
import { Loader2, Zap } from "lucide-react"
import type { Staff, QueueEntry } from "@/lib/types/database"

interface Props {
  barbers: Staff[]
  queueEntries: QueueEntry[]
  barberAvgMinutes: Record<string, number>
  onSelect: (barberId: string) => void
  loading?: boolean
  currentBarberId?: string | null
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

export function BarberPicker({
  barbers,
  queueEntries,
  barberAvgMinutes,
  onSelect,
  loading = false,
  currentBarberId,
}: Props) {
  const [selecting, setSelecting] = useState<string | null>(null)

  const maxLoad = Math.max(
    1,
    ...barbers.map(
      (b) => getBarberStats(b, queueEntries, barberAvgMinutes).totalLoad
    )
  )

  const minWaitBarber = (() => {
    let best: Staff | null = null
    let bestEta = Infinity
    for (const b of barbers) {
      const stats = getBarberStats(b, queueEntries, barberAvgMinutes)
      if (stats.eta < bestEta) {
        bestEta = stats.eta
        best = b
      }
    }
    return best
  })()

  const minWaitEta = minWaitBarber
    ? getBarberStats(minWaitBarber, queueEntries, barberAvgMinutes).eta
    : 0

  const handleSelect = async (barberId: string) => {
    setSelecting(barberId)
    onSelect(barberId)
  }

  const isDisabled = loading || selecting !== null

  return (
    <div className="space-y-3">
      {/* Least wait option */}
      {minWaitBarber && (
        <button
          onClick={() => handleSelect(minWaitBarber.id)}
          disabled={isDisabled || currentBarberId === minWaitBarber.id}
          className="w-full flex items-start gap-3 rounded-xl border border-emerald-500/30 bg-emerald-500/5 p-3.5 text-left transition-colors hover:bg-emerald-500/10 disabled:opacity-50 disabled:pointer-events-none"
        >
          <Zap className="h-5 w-5 text-emerald-400 shrink-0 mt-0.5" />
          <div className="flex-1 min-w-0">
            <p className="text-sm font-medium text-emerald-300">Menor espera</p>
            <p className="text-xs text-emerald-400/70 mt-0.5">
              Te atiende el barbero con menos cola
            </p>
          </div>
          <p className="text-lg font-bold text-emerald-400 shrink-0">
            {formatWaitTime(minWaitEta)}
          </p>
        </button>
      )}

      {/* Barber list */}
      {barbers.map((barber) => {
        const stats = getBarberStats(barber, queueEntries, barberAvgMinutes)
        const cfg = statusConfig[stats.status]
        const loadPct = Math.min(
          100,
          (stats.totalLoad / Math.max(maxLoad, 4)) * 100
        )
        const isCurrent = currentBarberId === barber.id

        return (
          <button
            key={barber.id}
            onClick={() => handleSelect(barber.id)}
            disabled={isDisabled || isCurrent}
            className={cn(
              "w-full rounded-xl border bg-card p-3.5 space-y-2.5 text-left transition-colors",
              isCurrent
                ? "border-primary/30 bg-primary/5 opacity-70"
                : "border-border hover:bg-accent/50 active:bg-accent",
              isDisabled && "opacity-50 pointer-events-none"
            )}
          >
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-full bg-muted text-sm font-bold">
                  {barber.full_name.charAt(0).toUpperCase()}
                </div>
                <div>
                  <p className="font-medium text-sm">
                    {barber.full_name}
                    {isCurrent && (
                      <span className="text-xs text-muted-foreground ml-2">
                        (actual)
                      </span>
                    )}
                  </p>
                  <p className="text-xs text-muted-foreground">
                    {stats.attending && "Atendiendo 1 persona"}
                    {stats.attending && stats.waiting > 0 && " · "}
                    {stats.waiting > 0 &&
                      `${stats.waiting} ${stats.waiting === 1 ? "persona espera" : "personas esperan"}`}
                    {!stats.attending && stats.waiting === 0 && "Sin espera"}
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-2">
                {selecting === barber.id && (
                  <Loader2 className="h-4 w-4 animate-spin text-muted-foreground" />
                )}
                <Badge
                  variant="outline"
                  className={cn("text-xs", cfg.className)}
                >
                  {cfg.label}
                </Badge>
              </div>
            </div>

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
          </button>
        )
      })}
    </div>
  )
}

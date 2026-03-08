"use client"

import { useState, useMemo } from "react"
import { Card, CardContent } from "@/components/ui/card"
import { OccupancyBadge } from "@/components/occupancy-badge"
import { BarberStatusList } from "@/components/barber-status-list"
import { useQueueRealtime } from "@/hooks/use-queue-realtime"
import { Users, Clock, UserCheck, ChevronDown, Zap } from "lucide-react"
import { cn, formatWaitTime } from "@/lib/utils"
import type { Branch, BranchSignal, QueueEntry, Staff } from "@/lib/types/database"

interface Props {
  branch: Branch
  signal: BranchSignal | undefined
  initialQueue: QueueEntry[]
  barbers: Staff[]
  barberAvgMinutes: Record<string, number>
}

function getBarberWait(
  barberId: string,
  entries: QueueEntry[],
  avgMap: Record<string, number>
) {
  const avg = avgMap[barberId] ?? avgMap.__fallback ?? 25
  const waiting = entries.filter(
    (e) => e.barber_id === barberId && e.status === "waiting"
  ).length
  const attending = entries.some(
    (e) => e.barber_id === barberId && e.status === "in_progress"
  )
  const totalLoad = waiting + (attending ? 1 : 0)
  return Math.round(totalLoad * avg)
}

export function BranchStatusCard({
  branch,
  signal,
  initialQueue,
  barbers,
  barberAvgMinutes,
}: Props) {
  const [expanded, setExpanded] = useState(false)
  const entries = useQueueRealtime(branch.id, initialQueue, expanded)

  const minWait = useMemo(() => {
    if (barbers.length === 0) return 0
    const waits = barbers.map((b) =>
      getBarberWait(b.id, entries, barberAvgMinutes)
    )
    return Math.min(...waits)
  }, [barbers, entries, barberAvgMinutes])

  return (
    <Card className="transition-colors">
      <CardContent className="p-0">
        {/* Header - always visible, clickable */}
        <button
          type="button"
          className="w-full text-left p-4 cursor-pointer"
          onClick={() => setExpanded((v) => !v)}
        >
          <div className="flex items-start justify-between">
            <div className="space-y-1">
              <h3 className="font-semibold text-lg">{branch.name}</h3>
              {branch.address && (
                <p className="text-sm text-muted-foreground">{branch.address}</p>
              )}
            </div>
            <div className="flex items-center gap-2">
              {signal && <OccupancyBadge level={signal.occupancy_level} />}
              <ChevronDown
                className={cn(
                  "h-4 w-4 text-muted-foreground transition-transform duration-200",
                  expanded && "rotate-180"
                )}
              />
            </div>
          </div>

          {signal && (
            <div className="mt-4 grid grid-cols-3 gap-3">
              <div className="flex items-center gap-2 text-sm">
                <Users className="h-4 w-4 text-muted-foreground shrink-0" />
                <div>
                  <p className="font-medium">{signal.queue_size}</p>
                  <p className="text-xs text-muted-foreground">En espera</p>
                </div>
              </div>
              <div className="flex items-center gap-2 text-sm">
                <Clock className="h-4 w-4 text-muted-foreground shrink-0" />
                <div>
                  <p className="font-medium">{formatWaitTime(minWait)}</p>
                  <p className="text-xs text-muted-foreground">Espera mín.</p>
                </div>
              </div>
              <div className="flex items-center gap-2 text-sm">
                <UserCheck className="h-4 w-4 text-muted-foreground shrink-0" />
                <div>
                  <p className="font-medium">{signal.active_barbers}</p>
                  <p className="text-xs text-muted-foreground">Barberos</p>
                </div>
              </div>
            </div>
          )}
        </button>

        {/* Expanded content */}
        <div
          className={cn(
            "grid transition-all duration-300 ease-in-out",
            expanded ? "grid-rows-[1fr]" : "grid-rows-[0fr]"
          )}
        >
          <div className="overflow-hidden">
            <div className="border-t border-border px-4 pb-4 pt-3 space-y-4">
              {/* "Any barber" suggestion */}
              <div className="flex items-start gap-3 rounded-xl border border-emerald-500/30 bg-emerald-500/5 p-3.5">
                <Zap className="h-5 w-5 text-emerald-400 shrink-0 mt-0.5" />
                <div>
                  <p className="text-sm font-medium text-emerald-300">
                    Si venís y elegís atenderte con cualquiera
                  </p>
                  <p className="text-xl font-bold text-emerald-400 mt-0.5">
                    {formatWaitTime(minWait)}
                  </p>
                </div>
              </div>

              {/* Barber list */}
              {barbers.length > 0 ? (
                <BarberStatusList
                  barbers={barbers}
                  queueEntries={entries}
                  barberAvgMinutes={barberAvgMinutes}
                />
              ) : (
                <p className="text-sm text-muted-foreground text-center py-2">
                  No hay barberos activos en esta sucursal.
                </p>
              )}
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  )
}

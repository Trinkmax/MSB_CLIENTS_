"use client"

import { useQueueRealtime } from "@/hooks/use-queue-realtime"
import { BarberStatusList } from "@/components/barber-status-list"
import { OccupancyBadge } from "@/components/occupancy-badge"
import { Card, CardContent } from "@/components/ui/card"
import { Users, UserCheck, Lightbulb, MapPin, Zap } from "lucide-react"
import { formatWaitTime } from "@/lib/utils"
import type { Branch, BranchSignal, QueueEntry, Staff } from "@/lib/types/database"
import { useBranchSignals } from "@/hooks/use-branch-signals"
import { useMemo } from "react"

interface Props {
  branch: Branch
  initialSignal: BranchSignal | null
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
  return { waiting, attending, totalLoad, avg, eta: Math.round(totalLoad * avg) }
}

export function BranchDetailClient({
  branch,
  initialSignal,
  initialQueue,
  barbers,
  barberAvgMinutes,
}: Props) {
  const signals = useBranchSignals(initialSignal ? [initialSignal] : [])
  const signal = signals.find((s) => s.branch_id === branch.id) ?? initialSignal
  const entries = useQueueRealtime(branch.id, initialQueue)

  const waitingTotal = entries.filter((e) => e.status === "waiting").length
  const inProgressTotal = entries.filter((e) => e.status === "in_progress").length

  const minWait = useMemo(() => {
    if (barbers.length === 0) return 0
    const waits = barbers.map(
      (b) => getBarberWait(b.id, entries, barberAvgMinutes).eta
    )
    return Math.min(...waits)
  }, [barbers, entries, barberAvgMinutes])

  return (
    <div className="space-y-6">
      {/* Branch header */}
      <div>
        <div className="flex items-center gap-2">
          <h2 className="text-2xl font-bold">{branch.name}</h2>
          {signal && <OccupancyBadge level={signal.occupancy_level} />}
        </div>
        {branch.address && (
          <div className="flex items-center gap-1.5 mt-1 text-sm text-muted-foreground">
            <MapPin className="h-3.5 w-3.5" />
            {branch.address}
          </div>
        )}
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 gap-3">
        <Card>
          <CardContent className="flex flex-col items-center p-3">
            <Users className="h-5 w-5 text-muted-foreground mb-1" />
            <p className="text-xl font-bold">{waitingTotal + inProgressTotal}</p>
            <p className="text-xs text-muted-foreground">Personas en local</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="flex flex-col items-center p-3">
            <UserCheck className="h-5 w-5 text-muted-foreground mb-1" />
            <p className="text-xl font-bold">{signal?.active_barbers ?? barbers.length}</p>
            <p className="text-xs text-muted-foreground">Barberos activos</p>
          </CardContent>
        </Card>
      </div>

      {/* "Any barber" suggestion */}
      <Card className="border-emerald-500/30 bg-emerald-500/5">
        <CardContent className="p-4">
          <div className="flex items-start gap-3">
            <Zap className="h-5 w-5 text-emerald-400 shrink-0 mt-0.5" />
            <div>
              <p className="text-sm font-medium text-emerald-300">
                Si venís y elegís atenderte con cualquiera
              </p>
              <p className="text-2xl font-bold text-emerald-400 mt-1">
                {formatWaitTime(minWait)}
              </p>
              <p className="text-xs text-muted-foreground mt-1">
                Tiempo estimado con el barbero más rápido disponible
              </p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Smart suggestion */}
      {signal?.suggestion_text && (
        <div className="flex items-start gap-3 rounded-xl border border-amber-500/20 bg-amber-500/5 p-4">
          <Lightbulb className="h-5 w-5 text-amber-400 shrink-0 mt-0.5" />
          <div>
            <p className="text-sm font-medium text-amber-200">Recomendación</p>
            <p className="text-sm text-muted-foreground mt-0.5">{signal.suggestion_text}</p>
          </div>
        </div>
      )}

      {/* Barbers list */}
      <div>
        <h3 className="text-sm font-semibold text-muted-foreground mb-3 uppercase tracking-wider">
          Barberos
        </h3>
        <BarberStatusList
          barbers={barbers}
          queueEntries={entries}
          barberAvgMinutes={barberAvgMinutes}
        />
      </div>
    </div>
  )
}

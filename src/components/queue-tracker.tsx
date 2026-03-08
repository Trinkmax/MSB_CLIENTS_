"use client"

import { useQueueStore } from "@/stores/queue-store"
import { useMyQueue } from "@/hooks/use-my-queue"
import { Card, CardContent } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Users, Clock, UserCheck, Armchair } from "lucide-react"
import { formatWaitTime } from "@/lib/utils"

interface Props {
  clientId: string
  avgServiceMinutes: number
}

export function QueueTracker({ clientId, avgServiceMinutes }: Props) {
  useMyQueue(clientId)

  const { activeEntry, peopleAhead } = useQueueStore()

  if (!activeEntry) {
    return (
      <div className="flex flex-col items-center justify-center rounded-xl border border-dashed p-10 text-center">
        <Armchair className="h-12 w-12 text-muted-foreground/40 mb-4" />
        <h3 className="font-semibold text-lg">No tenés turno activo</h3>
        <p className="text-sm text-muted-foreground mt-1 max-w-xs">
          Cuando hagas check-in en la barbería, acá vas a poder seguir tu turno en tiempo real.
        </p>
      </div>
    )
  }

  const isBeingServed = activeEntry.status === "in_progress"
  const eta = peopleAhead * avgServiceMinutes

  return (
    <div className="space-y-4">
      {/* Main status card */}
      <Card className={isBeingServed ? "border-emerald-500/30 bg-emerald-500/5" : ""}>
        <CardContent className="p-6 text-center">
          {isBeingServed ? (
            <>
              <div className="mx-auto mb-3 flex h-16 w-16 items-center justify-center rounded-full bg-emerald-500/20">
                <UserCheck className="h-8 w-8 text-emerald-400" />
              </div>
              <h3 className="text-xl font-bold text-emerald-300">Te están atendiendo</h3>
              <p className="text-sm text-muted-foreground mt-1">
                {activeEntry.barber?.full_name ?? "Tu barbero"} te está atendiendo ahora.
              </p>
            </>
          ) : (
            <>
              <p className="text-sm text-muted-foreground mb-1">Tu posición</p>
              <p className="text-5xl font-bold">{activeEntry.position}</p>
              <Badge variant="outline" className="mt-3 bg-amber-500/10 text-amber-400 border-amber-500/30">
                En espera
              </Badge>
            </>
          )}
        </CardContent>
      </Card>

      {/* Details */}
      {!isBeingServed && (
        <div className="grid grid-cols-2 gap-3">
          <Card>
            <CardContent className="flex items-center gap-3 p-4">
              <Users className="h-5 w-5 text-muted-foreground shrink-0" />
              <div>
                <p className="text-lg font-bold">{peopleAhead}</p>
                <p className="text-xs text-muted-foreground">Personas delante</p>
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="flex items-center gap-3 p-4">
              <Clock className="h-5 w-5 text-muted-foreground shrink-0" />
              <div>
                <p className="text-lg font-bold">{formatWaitTime(eta)}</p>
                <p className="text-xs text-muted-foreground">Espera estimada</p>
              </div>
            </CardContent>
          </Card>
        </div>
      )}

      {/* Barber info */}
      {activeEntry.barber && (
        <Card>
          <CardContent className="flex items-center gap-3 p-4">
            <div className="flex h-10 w-10 items-center justify-center rounded-full bg-muted text-sm font-bold">
              {activeEntry.barber.full_name.charAt(0).toUpperCase()}
            </div>
            <div>
              <p className="font-medium text-sm">{activeEntry.barber.full_name}</p>
              <p className="text-xs text-muted-foreground">
                {isBeingServed ? "Atendiéndote ahora" : "Tu barbero asignado"}
              </p>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  )
}

"use client"

import { useState, useTransition } from "react"
import { useQueueStore } from "@/stores/queue-store"
import { useMyQueue } from "@/hooks/use-my-queue"
import { Card, CardContent } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Users, Clock, UserCheck, Armchair, RefreshCw, X } from "lucide-react"
import { formatWaitTime } from "@/lib/utils"
import { changeMyBarber } from "@/lib/actions/data"
import { BarberPicker } from "@/components/barber-picker"
import type { Staff, QueueEntry } from "@/lib/types/database"

interface Props {
  clientId: string
  avgServiceMinutes: number
  barbers?: Staff[]
  branchQueueEntries?: QueueEntry[]
  barberAvgMinutes?: Record<string, number>
}

export function QueueTracker({
  clientId,
  avgServiceMinutes,
  barbers = [],
  branchQueueEntries = [],
  barberAvgMinutes = {},
}: Props) {
  useMyQueue(clientId)

  const { activeEntry, peopleAhead } = useQueueStore()
  const [showPicker, setShowPicker] = useState(false)
  const [isPending, startTransition] = useTransition()
  const [error, setError] = useState("")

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
  const isWaiting = activeEntry.status === "waiting"
  const eta = peopleAhead * avgServiceMinutes
  const canChangeBarber = isWaiting && barbers.length > 0

  const handleSelectBarber = (barberId: string) => {
    setError("")
    startTransition(async () => {
      const result = await changeMyBarber(activeEntry.id, barberId)
      if (result.success) {
        setShowPicker(false)
      } else {
        setError(result.error ?? "Error al cambiar barbero")
      }
    })
  }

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
            <div className="flex-1">
              <p className="font-medium text-sm">{activeEntry.barber.full_name}</p>
              <p className="text-xs text-muted-foreground">
                {isBeingServed ? "Atendiéndote ahora" : "Tu barbero asignado"}
              </p>
            </div>
            {canChangeBarber && !showPicker && (
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setShowPicker(true)}
                className="text-xs text-muted-foreground"
              >
                <RefreshCw className="h-3.5 w-3.5 mr-1" />
                Cambiar
              </Button>
            )}
          </CardContent>
        </Card>
      )}

      {/* Change barber button (when no barber assigned) */}
      {canChangeBarber && !activeEntry.barber && !showPicker && (
        <Button
          variant="outline"
          className="w-full"
          onClick={() => setShowPicker(true)}
        >
          <RefreshCw className="h-4 w-4 mr-2" />
          Elegir barbero
        </Button>
      )}

      {/* Barber picker */}
      {showPicker && canChangeBarber && (
        <Card>
          <CardContent className="p-4 space-y-3">
            <div className="flex items-center justify-between">
              <p className="font-medium text-sm">Elegí tu barbero</p>
              <Button
                variant="ghost"
                size="icon"
                className="h-7 w-7"
                onClick={() => {
                  setShowPicker(false)
                  setError("")
                }}
              >
                <X className="h-4 w-4" />
              </Button>
            </div>

            {error && (
              <p className="text-destructive text-sm">{error}</p>
            )}

            <BarberPicker
              barbers={barbers}
              queueEntries={branchQueueEntries}
              barberAvgMinutes={barberAvgMinutes}
              onSelect={handleSelectBarber}
              loading={isPending}
              currentBarberId={activeEntry.barber_id}
            />
          </CardContent>
        </Card>
      )}
    </div>
  )
}

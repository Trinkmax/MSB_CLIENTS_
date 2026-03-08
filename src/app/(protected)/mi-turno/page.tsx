import { getSession } from "@/lib/session"
import { createClient } from "@/lib/supabase/server"
import { QueueTracker } from "@/components/queue-tracker"
import type { Service } from "@/lib/types/database"

export default async function MiTurnoPage() {
  const clientId = (await getSession())!
  const supabase = await createClient()

  const { data: services } = await supabase
    .from("services")
    .select("duration_minutes")
    .eq("is_active", true)

  const durations = ((services ?? []) as Pick<Service, "duration_minutes">[])
    .map((s) => s.duration_minutes)
    .filter(Boolean) as number[]
  const avgServiceMinutes =
    durations.length > 0
      ? Math.round(durations.reduce((a, b) => a + b, 0) / durations.length)
      : 25

  return (
    <main className="mx-auto max-w-lg px-4 py-6">
      <div className="mb-6">
        <h2 className="text-2xl font-bold">Mi Turno</h2>
        <p className="text-sm text-muted-foreground mt-1">
          Seguí tu posición en la cola en tiempo real.
        </p>
      </div>
      <QueueTracker clientId={clientId} avgServiceMinutes={avgServiceMinutes} />
    </main>
  )
}

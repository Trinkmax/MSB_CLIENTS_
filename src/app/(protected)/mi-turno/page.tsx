import { getSession } from "@/lib/session"
import { createClient } from "@/lib/supabase/server"
import { QueueTracker } from "@/components/queue-tracker"
import { buildBarberAvgMinutes } from "@/lib/barber-avg"
import type { Service, Staff, QueueEntry, Visit } from "@/lib/types/database"

export const revalidate = 0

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

  const { data: activeEntry } = await supabase
    .from("queue_entries")
    .select("branch_id, status")
    .eq("client_id", clientId)
    .in("status", ["waiting", "in_progress"])
    .order("checked_in_at", { ascending: false })
    .limit(1)
    .maybeSingle()

  let barbers: Staff[] = []
  let branchQueueEntries: QueueEntry[] = []
  let barberAvgMinutes: Record<string, number> = {}

  if (activeEntry?.branch_id) {
    const [barbersRes, queueRes, visitsRes] = await Promise.all([
      supabase
        .from("staff")
        .select("*")
        .eq("branch_id", activeEntry.branch_id)
        .eq("role", "barber")
        .eq("is_active", true)
        .order("full_name"),
      supabase
        .from("queue_entries")
        .select("*")
        .eq("branch_id", activeEntry.branch_id)
        .in("status", ["waiting", "in_progress"]),
      supabase
        .from("visits")
        .select("barber_id, started_at, completed_at")
        .eq("branch_id", activeEntry.branch_id)
        .not("started_at", "is", null)
        .not("completed_at", "is", null)
        .order("completed_at", { ascending: false })
        .limit(200),
    ])

    barbers = (barbersRes.data ?? []) as Staff[]
    branchQueueEntries = (queueRes.data ?? []) as QueueEntry[]
    barberAvgMinutes = buildBarberAvgMinutes(
      (visitsRes.data ?? []) as Pick<Visit, "barber_id" | "started_at" | "completed_at">[],
      avgServiceMinutes
    )
  }

  return (
    <main className="mx-auto max-w-lg px-4 py-6">
      <div className="mb-6">
        <h2 className="text-2xl font-bold">Mi Turno</h2>
        <p className="text-sm text-muted-foreground mt-1">
          Seguí tu posición en la cola en tiempo real.
        </p>
      </div>
      <QueueTracker
        clientId={clientId}
        avgServiceMinutes={avgServiceMinutes}
        barbers={barbers}
        branchQueueEntries={branchQueueEntries}
        barberAvgMinutes={barberAvgMinutes}
      />
    </main>
  )
}

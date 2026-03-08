import { createClient } from "@/lib/supabase/server"
import { getSession } from "@/lib/session"
import { BranchList } from "@/components/branch-list"
import { BottomNav } from "@/components/bottom-nav"
import { buildBarberAvgMinutes } from "@/lib/barber-avg"
import { Scissors, LogIn } from "lucide-react"
import { Button } from "@/components/ui/button"
import Link from "next/link"
import type { Branch, BranchSignal, QueueEntry, Staff, Service, Visit } from "@/lib/types/database"

export const revalidate = 0

function groupBy<T>(items: T[], key: (item: T) => string): Record<string, T[]> {
  const map: Record<string, T[]> = {}
  for (const item of items) {
    const k = key(item)
    ;(map[k] ??= []).push(item)
  }
  return map
}

export default async function HomePage() {
  const supabase = await createClient()
  const session = await getSession()

  const [branchesRes, signalsRes, queueRes, staffRes, servicesRes, visitsRes] =
    await Promise.all([
      supabase.from("branches").select("*").eq("is_active", true).order("name"),
      supabase.from("branch_signals").select("*"),
      supabase
        .from("queue_entries")
        .select("*, barber:staff(id, full_name)")
        .in("status", ["waiting", "in_progress"])
        .order("position", { ascending: true }),
      supabase
        .from("staff")
        .select("*")
        .eq("role", "barber")
        .eq("is_active", true)
        .order("full_name"),
      supabase.from("services").select("duration_minutes").eq("is_active", true),
      supabase
        .from("visits")
        .select("barber_id, started_at, completed_at")
        .not("started_at", "is", null)
        .not("completed_at", "is", null),
    ])

  const branches = (branchesRes.data ?? []) as Branch[]
  const signals = (signalsRes.data ?? []) as BranchSignal[]
  const allQueue = (queueRes.data ?? []) as unknown as QueueEntry[]
  const allStaff = (staffRes.data ?? []) as Staff[]

  const services = (servicesRes.data ?? []) as Pick<Service, "duration_minutes">[]
  const durations = services.map((s) => s.duration_minutes).filter(Boolean) as number[]
  const avgServiceMinutes =
    durations.length > 0
      ? Math.round(durations.reduce((a, b) => a + b, 0) / durations.length)
      : 25

  const barberAvgMinutes = buildBarberAvgMinutes(
    (visitsRes.data ?? []) as Pick<Visit, "barber_id" | "started_at" | "completed_at">[],
    avgServiceMinutes
  )

  const queueByBranch = groupBy(allQueue, (e) => e.branch_id)
  const barbersByBranch = groupBy(allStaff, (s) => s.branch_id ?? "")

  return (
    <>
      <div className="min-h-svh pb-20">
        <header className="sticky top-0 z-40 border-b border-border bg-background/95 backdrop-blur-md supports-[backdrop-filter]:bg-background/80">
          <div className="mx-auto flex max-w-lg items-center justify-between px-4 py-3">
            <div className="flex items-center gap-2">
              <Scissors className="h-5 w-5" />
              <h1 className="font-semibold text-lg">Monaco</h1>
            </div>
            {!session && (
              <Button variant="ghost" size="sm" asChild>
                <Link href="/login">
                  <LogIn className="mr-1.5 h-4 w-4" />
                  Ingresar
                </Link>
              </Button>
            )}
          </div>
        </header>

        <main className="mx-auto max-w-lg px-4 py-6">
          <div className="mb-6">
            <h2 className="text-2xl font-bold">Sucursales</h2>
            <p className="text-sm text-muted-foreground mt-1">
              Tocá una sucursal para ver el estado de cada barbero.
            </p>
          </div>

          {branches.length === 0 ? (
            <div className="rounded-xl border border-dashed p-8 text-center">
              <p className="text-muted-foreground">No hay sucursales activas.</p>
            </div>
          ) : (
            <BranchList
              branches={branches}
              initialSignals={signals}
              queueByBranch={queueByBranch}
              barbersByBranch={barbersByBranch}
              barberAvgMinutes={barberAvgMinutes}
            />
          )}
        </main>
      </div>
      {session && <BottomNav />}
    </>
  )
}

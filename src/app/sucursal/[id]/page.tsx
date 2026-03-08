import { createClient } from "@/lib/supabase/server"
import { notFound } from "next/navigation"
import { BranchDetailClient } from "@/components/branch-detail-client"
import { Button } from "@/components/ui/button"
import { ArrowLeft } from "lucide-react"
import Link from "next/link"
import { buildBarberAvgMinutes } from "@/lib/barber-avg"
import type { Branch, BranchSignal, QueueEntry, Staff, Service, Visit } from "@/lib/types/database"

export const revalidate = 0

export default async function BranchPage({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  const { id } = await params
  const supabase = await createClient()

  const { data: branch } = await supabase
    .from("branches")
    .select("*")
    .eq("id", id)
    .eq("is_active", true)
    .maybeSingle()

  if (!branch) notFound()

  const [signalRes, queueRes, barbersRes, servicesRes, visitsRes] =
    await Promise.all([
      supabase
        .from("branch_signals")
        .select("*")
        .eq("branch_id", id)
        .maybeSingle(),
      supabase
        .from("queue_entries")
        .select("*, barber:staff(id, full_name)")
        .eq("branch_id", id)
        .in("status", ["waiting", "in_progress"])
        .order("position", { ascending: true }),
      supabase
        .from("staff")
        .select("*")
        .eq("branch_id", id)
        .eq("role", "barber")
        .eq("is_active", true)
        .order("full_name"),
      supabase
        .from("services")
        .select("duration_minutes")
        .eq("is_active", true),
      supabase
        .from("visits")
        .select("barber_id, started_at, completed_at")
        .eq("branch_id", id)
        .not("started_at", "is", null)
        .not("completed_at", "is", null),
    ])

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

  return (
    <div className="min-h-svh">
      <header className="sticky top-0 z-40 border-b border-border bg-background/95 backdrop-blur-md supports-[backdrop-filter]:bg-background/80">
        <div className="mx-auto flex max-w-lg items-center px-4 py-3">
          <Button variant="ghost" size="icon" asChild className="mr-2">
            <Link href="/">
              <ArrowLeft className="h-5 w-5" />
            </Link>
          </Button>
          <h1 className="font-semibold">{(branch as Branch).name}</h1>
        </div>
      </header>

      <main className="mx-auto max-w-lg px-4 py-6">
        <BranchDetailClient
          branch={branch as Branch}
          initialSignal={signalRes.data as BranchSignal | null}
          initialQueue={(queueRes.data ?? []) as unknown as QueueEntry[]}
          barbers={(barbersRes.data ?? []) as Staff[]}
          barberAvgMinutes={barberAvgMinutes}
        />
      </main>
    </div>
  )
}

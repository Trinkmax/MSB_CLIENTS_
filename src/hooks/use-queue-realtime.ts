"use client"

import { useEffect, useState } from "react"
import { createClient } from "@/lib/supabase/client"
import type { QueueEntry } from "@/lib/types/database"

export function useQueueRealtime(
  branchId: string,
  initialEntries: QueueEntry[],
  enabled = true
) {
  const [entries, setEntries] = useState<QueueEntry[]>(initialEntries)

  useEffect(() => {
    setEntries(initialEntries)
  }, [initialEntries])

  useEffect(() => {
    if (!enabled) return

    const supabase = createClient()

    const channel = supabase
      .channel(`queue_${branchId}`)
      .on(
        "postgres_changes",
        {
          event: "*",
          schema: "public",
          table: "queue_entries",
          filter: `branch_id=eq.${branchId}`,
        },
        async () => {
          const { data } = await supabase
            .from("queue_entries")
            .select("*, barber:staff(id, full_name)")
            .eq("branch_id", branchId)
            .in("status", ["waiting", "in_progress"])
            .order("position", { ascending: true })

          if (data) setEntries(data as unknown as QueueEntry[])
        }
      )
      .subscribe()

    return () => {
      supabase.removeChannel(channel)
    }
  }, [branchId, enabled])

  return entries
}

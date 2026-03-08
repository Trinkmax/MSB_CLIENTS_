"use client"

import { useEffect, useCallback } from "react"
import { createClient } from "@/lib/supabase/client"
import { useQueueStore } from "@/stores/queue-store"

export function useMyQueue(clientId: string | null) {
  const { setActiveEntry, setPosition, clear } = useQueueStore()

  const fetchMyQueue = useCallback(async () => {
    if (!clientId) {
      clear()
      return
    }

    const supabase = createClient()

    const { data: myEntry } = await supabase
      .from("queue_entries")
      .select("*, barber:staff(id, full_name, is_active)")
      .eq("client_id", clientId)
      .in("status", ["waiting", "in_progress"])
      .order("checked_in_at", { ascending: false })
      .limit(1)
      .maybeSingle()

    if (!myEntry) {
      clear()
      return
    }

    setActiveEntry(myEntry as unknown as Parameters<typeof setActiveEntry>[0])

    const { count } = await supabase
      .from("queue_entries")
      .select("*", { count: "exact", head: true })
      .eq("branch_id", myEntry.branch_id)
      .eq("status", "waiting")
      .lt("position", myEntry.position)
      .then((res) => {
        if (myEntry.barber_id) {
          return supabase
            .from("queue_entries")
            .select("*", { count: "exact", head: true })
            .eq("branch_id", myEntry.branch_id)
            .eq("barber_id", myEntry.barber_id)
            .eq("status", "waiting")
            .lt("position", myEntry.position)
        }
        return res
      })

    setPosition(myEntry.position, count ?? 0)
  }, [clientId, setActiveEntry, setPosition, clear])

  useEffect(() => {
    fetchMyQueue()

    if (!clientId) return

    const supabase = createClient()

    const channel = supabase
      .channel(`my_queue_${clientId}`)
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "queue_entries" },
        () => {
          fetchMyQueue()
        }
      )
      .subscribe()

    return () => {
      supabase.removeChannel(channel)
    }
  }, [clientId, fetchMyQueue])
}

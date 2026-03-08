"use client"

import { useEffect, useState } from "react"
import { createClient } from "@/lib/supabase/client"
import type { BranchSignal } from "@/lib/types/database"

export function useBranchSignals(initialSignals: BranchSignal[]) {
  const [signals, setSignals] = useState<BranchSignal[]>(initialSignals)

  useEffect(() => {
    const supabase = createClient()

    const channel = supabase
      .channel("branch_signals_realtime")
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "branch_signals" },
        (payload) => {
          if (payload.eventType === "UPDATE" || payload.eventType === "INSERT") {
            const updated = payload.new as BranchSignal
            setSignals((prev) =>
              prev.map((s) =>
                s.branch_id === updated.branch_id ? { ...s, ...updated } : s
              )
            )
          }
        }
      )
      .subscribe()

    return () => {
      supabase.removeChannel(channel)
    }
  }, [])

  return signals
}

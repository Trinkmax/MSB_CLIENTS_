"use client"

import { useEffect } from "react"
import { useSessionStore } from "@/stores/session-store"
import type { Client } from "@/lib/types/database"

export function SessionProvider({
  client,
  children,
}: {
  client: Client
  children: React.ReactNode
}) {
  const setClient = useSessionStore((s) => s.setClient)

  useEffect(() => {
    setClient(client)
  }, [client, setClient])

  return <>{children}</>
}

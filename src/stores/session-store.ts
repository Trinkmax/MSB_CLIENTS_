import { create } from "zustand"
import type { Client } from "@/lib/types/database"

interface SessionState {
  client: Client | null
  isAuthenticated: boolean
  setClient: (client: Client) => void
  clear: () => void
}

export const useSessionStore = create<SessionState>((set) => ({
  client: null,
  isAuthenticated: false,
  setClient: (client) => set({ client, isAuthenticated: true }),
  clear: () => set({ client: null, isAuthenticated: false }),
}))

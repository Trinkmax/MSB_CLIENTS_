import { create } from "zustand"
import type { QueueEntry } from "@/lib/types/database"

interface QueueState {
  activeEntry: QueueEntry | null
  position: number | null
  peopleAhead: number
  setActiveEntry: (entry: QueueEntry | null) => void
  setPosition: (position: number | null, ahead: number) => void
  clear: () => void
}

export const useQueueStore = create<QueueState>((set) => ({
  activeEntry: null,
  position: null,
  peopleAhead: 0,
  setActiveEntry: (entry) => set({ activeEntry: entry }),
  setPosition: (position, ahead) => set({ position, peopleAhead: ahead }),
  clear: () => set({ activeEntry: null, position: null, peopleAhead: 0 }),
}))

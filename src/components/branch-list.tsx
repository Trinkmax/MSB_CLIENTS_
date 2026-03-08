"use client"

import { useBranchSignals } from "@/hooks/use-branch-signals"
import { BranchStatusCard } from "@/components/branch-status-card"
import type { Branch, BranchSignal, QueueEntry, Staff } from "@/lib/types/database"

interface Props {
  branches: Branch[]
  initialSignals: BranchSignal[]
  queueByBranch: Record<string, QueueEntry[]>
  barbersByBranch: Record<string, Staff[]>
  barberAvgMinutes: Record<string, number>
}

export function BranchList({
  branches,
  initialSignals,
  queueByBranch,
  barbersByBranch,
  barberAvgMinutes,
}: Props) {
  const signals = useBranchSignals(initialSignals)

  return (
    <div className="space-y-3">
      {branches.map((branch) => (
        <BranchStatusCard
          key={branch.id}
          branch={branch}
          signal={signals.find((s) => s.branch_id === branch.id)}
          initialQueue={queueByBranch[branch.id] ?? []}
          barbers={barbersByBranch[branch.id] ?? []}
          barberAvgMinutes={barberAvgMinutes}
        />
      ))}
    </div>
  )
}

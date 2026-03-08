import { Progress } from "@/components/ui/progress"

interface Props {
  currentPoints: number
  targetPoints: number
  rewardDescription: string
}

export function PointsProgressBar({ currentPoints, targetPoints, rewardDescription }: Props) {
  const percentage = Math.min((currentPoints / targetPoints) * 100, 100)
  const remaining = Math.max(targetPoints - currentPoints, 0)

  return (
    <div className="space-y-3">
      <div className="flex items-end justify-between">
        <div>
          <p className="text-sm text-muted-foreground">Progreso</p>
          <p className="text-sm font-medium">
            {currentPoints} / {targetPoints} puntos
          </p>
        </div>
        <p className="text-xs text-muted-foreground">
          {remaining > 0 ? `Faltan ${remaining}` : "Completado"}
        </p>
      </div>
      <Progress value={percentage} className="h-3" />
      <p className="text-xs text-muted-foreground">
        Próximo premio: <span className="font-medium text-foreground">{rewardDescription}</span>
      </p>
    </div>
  )
}

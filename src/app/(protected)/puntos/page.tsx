import { getClientPoints } from "@/lib/actions/data"
import { PointsProgressBar } from "@/components/points-progress-bar"
import { Card, CardContent } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Separator } from "@/components/ui/separator"
import { Star, TrendingUp, TrendingDown, Target } from "lucide-react"
import { format } from "date-fns"
import { es } from "date-fns/locale"
import type { PointTransaction, ClientGoal } from "@/lib/types/database"

export default async function PuntosPage() {
  const data = await getClientPoints()

  return (
    <main className="mx-auto max-w-lg px-4 py-6">
      <div className="mb-6">
        <h2 className="text-2xl font-bold">Mis Puntos</h2>
        <p className="text-sm text-muted-foreground mt-1">
          Acumulá puntos con cada visita y canjeá premios.
        </p>
      </div>

      {/* Balance */}
      <Card className="mb-6">
        <CardContent className="p-6 text-center">
          <Star className="mx-auto h-8 w-8 text-amber-400 mb-2" />
          <p className="text-4xl font-bold">{data.totalBalance}</p>
          <p className="text-sm text-muted-foreground mt-1">puntos disponibles</p>
          <div className="mt-4 flex justify-center gap-6 text-sm">
            <div>
              <p className="font-medium">{data.totalEarned}</p>
              <p className="text-xs text-muted-foreground">ganados</p>
            </div>
            <Separator orientation="vertical" className="h-8" />
            <div>
              <p className="font-medium">{data.loyalty?.total_visits ?? 0}</p>
              <p className="text-xs text-muted-foreground">visitas</p>
            </div>
            <Separator orientation="vertical" className="h-8" />
            <div>
              <p className="font-medium">{data.loyalty?.current_streak ?? 0}</p>
              <p className="text-xs text-muted-foreground">racha</p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Progress */}
      {data.config && (
        <Card className="mb-6">
          <CardContent className="p-4">
            <PointsProgressBar
              currentPoints={data.totalBalance}
              targetPoints={data.config.redemption_threshold}
              rewardDescription={data.config.reward_description}
            />
          </CardContent>
        </Card>
      )}

      {/* Active goals */}
      {data.goals.length > 0 && (
        <div className="mb-6">
          <h3 className="text-sm font-semibold text-muted-foreground mb-3 uppercase tracking-wider">
            Metas activas
          </h3>
          <div className="space-y-2">
            {data.goals.map((goal: ClientGoal) => (
              <Card key={goal.id}>
                <CardContent className="flex items-center gap-3 p-3">
                  <Target className="h-5 w-5 text-amber-400 shrink-0" />
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium truncate">{goal.title}</p>
                    <p className="text-xs text-muted-foreground">
                      {goal.current_value} / {goal.target_value}
                    </p>
                  </div>
                  {goal.reward && (
                    <Badge variant="outline" className="text-xs shrink-0">
                      {goal.reward.name}
                    </Badge>
                  )}
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      )}

      {/* Transaction history */}
      <div>
        <h3 className="text-sm font-semibold text-muted-foreground mb-3 uppercase tracking-wider">
          Movimientos
        </h3>
        {data.transactions.length === 0 ? (
          <p className="text-sm text-muted-foreground text-center py-6">
            No hay movimientos todavía.
          </p>
        ) : (
          <div className="space-y-1.5">
            {data.transactions.map((tx: PointTransaction) => (
              <div
                key={tx.id}
                className="flex items-center justify-between rounded-lg p-3 hover:bg-muted/30"
              >
                <div className="flex items-center gap-3">
                  {tx.type === "earned" ? (
                    <TrendingUp className="h-4 w-4 text-emerald-400" />
                  ) : (
                    <TrendingDown className="h-4 w-4 text-red-400" />
                  )}
                  <div>
                    <p className="text-sm font-medium">
                      {tx.description ?? (tx.type === "earned" ? "Puntos ganados" : "Canje")}
                    </p>
                    <p className="text-xs text-muted-foreground">
                      {format(new Date(tx.created_at), "d MMM yyyy", { locale: es })}
                    </p>
                  </div>
                </div>
                <span
                  className={`text-sm font-semibold ${
                    tx.type === "earned" ? "text-emerald-400" : "text-red-400"
                  }`}
                >
                  {tx.type === "earned" ? "+" : "-"}
                  {tx.points}
                </span>
              </div>
            ))}
          </div>
        )}
      </div>
    </main>
  )
}

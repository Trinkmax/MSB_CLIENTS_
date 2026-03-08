import { getClientRewards } from "@/lib/actions/data"
import { RewardCard } from "@/components/reward-card"
import { Card, CardContent } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Gift, ShoppingBag } from "lucide-react"
import type { RewardCatalog, ClientReward } from "@/lib/types/database"

export default async function RecompensasPage() {
  const data = await getClientRewards()

  return (
    <main className="mx-auto max-w-lg px-4 py-6">
      <div className="mb-6">
        <h2 className="text-2xl font-bold">Recompensas</h2>
        <p className="text-sm text-muted-foreground mt-1">
          Tus premios disponibles y el catálogo completo.
        </p>
      </div>

      <Tabs defaultValue="mis-premios">
        <TabsList className="w-full mb-4">
          <TabsTrigger value="mis-premios" className="flex-1">
            Mis premios
            {data.available.length > 0 && (
              <Badge className="ml-1.5 bg-amber-500/15 text-amber-400 border-amber-500/30 text-xs">
                {data.available.length}
              </Badge>
            )}
          </TabsTrigger>
          <TabsTrigger value="catalogo" className="flex-1">
            Catálogo
          </TabsTrigger>
        </TabsList>

        <TabsContent value="mis-premios">
          {data.available.length === 0 && data.redeemed.length === 0 ? (
            <div className="rounded-xl border border-dashed p-8 text-center">
              <Gift className="mx-auto h-10 w-10 text-muted-foreground/40 mb-3" />
              <p className="text-muted-foreground">
                Todavía no tenés premios. Seguí acumulando puntos.
              </p>
            </div>
          ) : (
            <div className="space-y-3">
              {data.available.length > 0 && (
                <div>
                  <h3 className="text-xs font-semibold text-muted-foreground mb-2 uppercase tracking-wider">
                    Disponibles ({data.available.length})
                  </h3>
                  <div className="space-y-2">
                    {data.available.map((r: ClientReward) => (
                      <RewardCard key={r.id} reward={r} />
                    ))}
                  </div>
                </div>
              )}
              {data.redeemed.length > 0 && (
                <div className="mt-4">
                  <h3 className="text-xs font-semibold text-muted-foreground mb-2 uppercase tracking-wider">
                    Canjeados ({data.redeemed.length})
                  </h3>
                  <div className="space-y-2">
                    {data.redeemed.map((r: ClientReward) => (
                      <RewardCard key={r.id} reward={r} />
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}
        </TabsContent>

        <TabsContent value="catalogo">
          {data.catalog.length === 0 ? (
            <div className="rounded-xl border border-dashed p-8 text-center">
              <ShoppingBag className="mx-auto h-10 w-10 text-muted-foreground/40 mb-3" />
              <p className="text-muted-foreground">
                No hay premios disponibles en el catálogo por ahora.
              </p>
            </div>
          ) : (
            <div className="space-y-2">
              {data.catalog.map((reward: RewardCatalog) => (
                <Card key={reward.id}>
                  <CardContent className="flex items-center gap-3 p-4">
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-primary/10">
                      <Gift className="h-5 w-5 text-primary" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="font-medium text-sm">{reward.name}</p>
                      {reward.description && (
                        <p className="text-xs text-muted-foreground truncate">
                          {reward.description}
                        </p>
                      )}
                    </div>
                    {reward.discount_pct && (
                      <Badge variant="outline" className="text-xs shrink-0">
                        {reward.discount_pct}% dto
                      </Badge>
                    )}
                    {reward.is_free_service && (
                      <Badge variant="outline" className="text-xs shrink-0 bg-emerald-500/15 text-emerald-400 border-emerald-500/30">
                        Gratis
                      </Badge>
                    )}
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </TabsContent>
      </Tabs>
    </main>
  )
}

import { getClientHistory } from "@/lib/actions/data"
import { Card, CardContent } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Separator } from "@/components/ui/separator"
import { Calendar, Scissors, DollarSign, MapPin } from "lucide-react"
import { formatCurrency } from "@/lib/utils"
import { format } from "date-fns"
import { es } from "date-fns/locale"
import type { Visit } from "@/lib/types/database"

export default async function HistorialPage() {
  const { visits, total } = await getClientHistory()

  return (
    <main className="mx-auto max-w-lg px-4 py-6">
      <div className="mb-6">
        <h2 className="text-2xl font-bold">Historial</h2>
        <p className="text-sm text-muted-foreground mt-1">
          {total} visita{total !== 1 ? "s" : ""} en total
        </p>
      </div>

      {visits.length === 0 ? (
        <div className="rounded-xl border border-dashed p-8 text-center">
          <Scissors className="mx-auto h-10 w-10 text-muted-foreground/40 mb-3" />
          <p className="text-muted-foreground">Todavía no tenés visitas registradas.</p>
        </div>
      ) : (
        <div className="space-y-3">
          {visits.map((visit: Visit) => (
            <Card key={visit.id}>
              <CardContent className="p-4">
                <div className="flex items-start justify-between">
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <Calendar className="h-3.5 w-3.5 text-muted-foreground" />
                      <span className="text-sm font-medium">
                        {format(new Date(visit.completed_at), "d 'de' MMMM, yyyy", {
                          locale: es,
                        })}
                      </span>
                    </div>
                    {visit.service && (
                      <div className="flex items-center gap-2">
                        <Scissors className="h-3.5 w-3.5 text-muted-foreground" />
                        <span className="text-sm text-muted-foreground">
                          {visit.service.name}
                        </span>
                      </div>
                    )}
                    {visit.barber && (
                      <p className="text-xs text-muted-foreground pl-5.5">
                        por {visit.barber.full_name}
                      </p>
                    )}
                    {visit.branch && (
                      <div className="flex items-center gap-2">
                        <MapPin className="h-3.5 w-3.5 text-muted-foreground" />
                        <span className="text-xs text-muted-foreground">
                          {visit.branch.name}
                        </span>
                      </div>
                    )}
                  </div>
                  <div className="text-right">
                    <Badge variant="secondary" className="text-xs">
                      <DollarSign className="mr-0.5 h-3 w-3" />
                      {formatCurrency(visit.amount)}
                    </Badge>
                    <p className="text-xs text-muted-foreground mt-1 capitalize">
                      {visit.payment_method === "cash"
                        ? "Efectivo"
                        : visit.payment_method === "card"
                          ? "Tarjeta"
                          : "Transferencia"}
                    </p>
                  </div>
                </div>
                {visit.tags && visit.tags.length > 0 && (
                  <>
                    <Separator className="my-2" />
                    <div className="flex flex-wrap gap-1">
                      {visit.tags.map((tag) => (
                        <Badge key={tag} variant="outline" className="text-xs">
                          {tag}
                        </Badge>
                      ))}
                    </div>
                  </>
                )}
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </main>
  )
}

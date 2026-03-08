import { getClientData } from "@/lib/actions/auth"
import { getClientPoints, getClientReviews } from "@/lib/actions/data"
import { redirect } from "next/navigation"
import { Card, CardContent } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Separator } from "@/components/ui/separator"
import { Badge } from "@/components/ui/badge"
import {
  Star,
  History,
  Gift,
  MessageSquare,
  LogOut,
  Phone,
  Calendar,
} from "lucide-react"
import { formatPhone } from "@/lib/utils"
import { format } from "date-fns"
import { es } from "date-fns/locale"
import Link from "next/link"
import { logoutAction } from "@/lib/actions/auth"

export default async function PerfilPage() {
  const client = await getClientData()
  if (!client) redirect("/login")

  const [pointsData, reviewsData] = await Promise.all([
    getClientPoints().catch(() => null),
    getClientReviews().catch(() => null),
  ])

  const pendingReviews = reviewsData?.pending?.length ?? 0

  return (
    <main className="mx-auto max-w-lg px-4 py-6">
      {/* Profile header */}
      <div className="mb-6 flex items-center gap-4">
        <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-primary/10 text-2xl font-bold text-primary">
          {client.name.charAt(0).toUpperCase()}
        </div>
        <div>
          <h2 className="text-2xl font-bold">{client.name}</h2>
          <div className="flex items-center gap-1.5 text-sm text-muted-foreground">
            <Phone className="h-3.5 w-3.5" />
            {formatPhone(client.phone)}
          </div>
        </div>
      </div>

      {/* Points summary */}
      {pointsData && (
        <Card className="mb-6">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Tus puntos</p>
                <p className="text-3xl font-bold">{pointsData.totalBalance}</p>
              </div>
              <div className="text-right">
                <p className="text-sm text-muted-foreground">Visitas totales</p>
                <p className="text-3xl font-bold">
                  {pointsData.loyalty?.total_visits ?? 0}
                </p>
              </div>
            </div>
            {pointsData.loyalty?.last_visit_at && (
              <div className="mt-3 flex items-center gap-1.5 text-xs text-muted-foreground">
                <Calendar className="h-3.5 w-3.5" />
                Última visita:{" "}
                {format(new Date(pointsData.loyalty.last_visit_at), "d 'de' MMMM", {
                  locale: es,
                })}
              </div>
            )}
          </CardContent>
        </Card>
      )}

      {/* Quick links */}
      <div className="space-y-1.5">
        <Link href="/historial">
          <div className="flex items-center justify-between rounded-xl p-3 transition-colors hover:bg-muted/50">
            <div className="flex items-center gap-3">
              <History className="h-5 w-5 text-muted-foreground" />
              <span className="text-sm font-medium">Historial de visitas</span>
            </div>
          </div>
        </Link>

        <Link href="/puntos">
          <div className="flex items-center justify-between rounded-xl p-3 transition-colors hover:bg-muted/50">
            <div className="flex items-center gap-3">
              <Star className="h-5 w-5 text-muted-foreground" />
              <span className="text-sm font-medium">Mis puntos</span>
            </div>
            {pointsData && (
              <Badge variant="secondary" className="text-xs">
                {pointsData.totalBalance} pts
              </Badge>
            )}
          </div>
        </Link>

        <Link href="/recompensas">
          <div className="flex items-center justify-between rounded-xl p-3 transition-colors hover:bg-muted/50">
            <div className="flex items-center gap-3">
              <Gift className="h-5 w-5 text-muted-foreground" />
              <span className="text-sm font-medium">Recompensas</span>
            </div>
          </div>
        </Link>

        <Link href="/resenas">
          <div className="flex items-center justify-between rounded-xl p-3 transition-colors hover:bg-muted/50">
            <div className="flex items-center gap-3">
              <MessageSquare className="h-5 w-5 text-muted-foreground" />
              <span className="text-sm font-medium">Reseñas</span>
            </div>
            {pendingReviews > 0 && (
              <Badge className="bg-amber-500/15 text-amber-400 border-amber-500/30 text-xs">
                {pendingReviews} pendiente{pendingReviews > 1 ? "s" : ""}
              </Badge>
            )}
          </div>
        </Link>

        <Separator className="my-2" />

        <form action={logoutAction}>
          <button
            type="submit"
            className="flex w-full items-center gap-3 rounded-xl p-3 text-sm font-medium text-destructive transition-colors hover:bg-destructive/10"
          >
            <LogOut className="h-5 w-5" />
            Cerrar sesión
          </button>
        </form>
      </div>
    </main>
  )
}

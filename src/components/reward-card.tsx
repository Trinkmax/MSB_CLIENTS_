"use client"

import { useState } from "react"
import { Card, CardContent } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Gift, QrCode } from "lucide-react"
import { QRCodeSVG } from "qrcode.react"
import type { ClientReward } from "@/lib/types/database"

interface Props {
  reward: ClientReward
}

export function RewardCard({ reward }: Props) {
  const [showQR, setShowQR] = useState(false)

  const isAvailable = reward.status === "available"

  return (
    <>
      <Card className={isAvailable ? "border-amber-500/20" : "opacity-60"}>
        <CardContent className="p-4">
          <div className="flex items-start justify-between">
            <div className="flex items-start gap-3">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-amber-500/10">
                <Gift className="h-5 w-5 text-amber-400" />
              </div>
              <div>
                <p className="font-medium text-sm">
                  {reward.reward?.name ?? "Recompensa"}
                </p>
                {reward.reward?.description && (
                  <p className="text-xs text-muted-foreground mt-0.5">
                    {reward.reward.description}
                  </p>
                )}
              </div>
            </div>
            <Badge
              variant="outline"
              className={
                isAvailable
                  ? "bg-emerald-500/15 text-emerald-400 border-emerald-500/30 text-xs"
                  : "text-xs"
              }
            >
              {isAvailable ? "Disponible" : "Canjeado"}
            </Badge>
          </div>
          {isAvailable && (
            <Button
              variant="outline"
              size="sm"
              className="mt-3 w-full"
              onClick={() => setShowQR(true)}
            >
              <QrCode className="mr-1.5 h-4 w-4" />
              Mostrar código
            </Button>
          )}
        </CardContent>
      </Card>

      <Dialog open={showQR} onOpenChange={setShowQR}>
        <DialogContent className="max-w-xs text-center">
          <DialogHeader>
            <DialogTitle>Tu código de canje</DialogTitle>
          </DialogHeader>
          <div className="flex flex-col items-center gap-4 py-4">
            <div className="rounded-xl bg-white p-4">
              <QRCodeSVG value={reward.qr_code} size={180} />
            </div>
            <p className="text-xs text-muted-foreground font-mono tracking-widest">
              {reward.qr_code.slice(0, 8).toUpperCase()}
            </p>
            <p className="text-sm text-muted-foreground">
              Mostrá este código en la barbería para canjear tu premio.
            </p>
          </div>
        </DialogContent>
      </Dialog>
    </>
  )
}

"use client"

import { useState, useTransition } from "react"
import { Card, CardContent } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Separator } from "@/components/ui/separator"
import {
  Star,
  Send,
  Loader2,
  ExternalLink,
  CheckCircle2,
  Scissors,
  Calendar,
} from "lucide-react"
import { cn } from "@/lib/utils"
import { submitReview } from "@/lib/actions/data"
import { toast } from "sonner"
import { format } from "date-fns"
import { es } from "date-fns/locale"
import type { ReviewRequest } from "@/lib/types/database"

const improvementOptions = [
  "Tiempo de espera",
  "Calidad del corte",
  "Atención del barbero",
  "Limpieza del local",
  "Precio",
  "Organización",
]

interface Props {
  requests: ReviewRequest[]
  onComplete: () => void
}

export function ReviewFlow({ requests, onComplete }: Props) {
  const [currentIndex, setCurrentIndex] = useState(0)
  const [rating, setRating] = useState(0)
  const [hoveredStar, setHoveredStar] = useState(0)
  const [comment, setComment] = useState("")
  const [selectedImprovements, setSelectedImprovements] = useState<string[]>([])
  const [step, setStep] = useState<"rate" | "details" | "done">("rate")
  const [googleUrl, setGoogleUrl] = useState<string | null>(null)
  const [isPending, startTransition] = useTransition()

  const request = requests[currentIndex]
  if (!request) return null

  const visit = request.visit
  const barberName = (visit as unknown as { barber?: { full_name: string } })?.barber?.full_name
  const serviceName = (visit as unknown as { service?: { name: string } })?.service?.name
  const branchName = (visit as unknown as { branch?: { name: string } })?.branch?.name

  function getCategory(r: number): "high" | "improvement" | "low" {
    if (r >= 4) return "high"
    if (r === 3) return "improvement"
    return "low"
  }

  function handleRatingSubmit() {
    if (rating === 0) return

    const category = getCategory(rating)
    if (category === "high") {
      handleSubmit()
    } else {
      setStep("details")
    }
  }

  function handleSubmit() {
    const category = getCategory(rating)

    startTransition(async () => {
      const result = await submitReview({
        reviewRequestId: request.id,
        rating,
        category,
        comment: comment.trim() || undefined,
        improvementCategories: selectedImprovements.length > 0 ? selectedImprovements : undefined,
      })

      if (result.success) {
        toast.success("Gracias por tu reseña")
        if (result.redirectToGoogle && result.googleUrl) {
          setGoogleUrl(result.googleUrl)
        }
        setStep("done")
      } else {
        toast.error(result.error)
      }
    })
  }

  function handleNext() {
    if (currentIndex < requests.length - 1) {
      setCurrentIndex((prev) => prev + 1)
      resetState()
    } else {
      onComplete()
    }
  }

  function resetState() {
    setRating(0)
    setHoveredStar(0)
    setComment("")
    setSelectedImprovements([])
    setStep("rate")
    setGoogleUrl(null)
  }

  function toggleImprovement(item: string) {
    setSelectedImprovements((prev) =>
      prev.includes(item) ? prev.filter((i) => i !== item) : [...prev, item]
    )
  }

  return (
    <Card>
      <CardContent className="p-5">
        {/* Visit info */}
        <div className="mb-4">
          <div className="flex items-center gap-2 text-sm">
            <Calendar className="h-3.5 w-3.5 text-muted-foreground" />
            <span>
              {visit?.completed_at
                ? format(new Date(visit.completed_at), "d 'de' MMMM", { locale: es })
                : "Visita reciente"}
            </span>
          </div>
          <div className="flex items-center gap-2 text-sm mt-1">
            <Scissors className="h-3.5 w-3.5 text-muted-foreground" />
            <span className="text-muted-foreground">
              {serviceName ?? "Servicio"} {barberName ? `con ${barberName}` : ""}
              {branchName ? ` — ${branchName}` : ""}
            </span>
          </div>
        </div>

        <Separator className="mb-4" />

        {step === "rate" && (
          <div className="space-y-5">
            <div className="text-center">
              <p className="font-medium mb-3">¿Cómo fue tu experiencia?</p>
              <div className="flex justify-center gap-1.5">
                {[1, 2, 3, 4, 5].map((star) => (
                  <button
                    key={star}
                    type="button"
                    onMouseEnter={() => setHoveredStar(star)}
                    onMouseLeave={() => setHoveredStar(0)}
                    onClick={() => setRating(star)}
                    className="p-1 transition-transform hover:scale-110"
                  >
                    <Star
                      className={cn(
                        "h-8 w-8 transition-colors",
                        (hoveredStar || rating) >= star
                          ? "fill-amber-400 text-amber-400"
                          : "text-muted-foreground/30"
                      )}
                    />
                  </button>
                ))}
              </div>
              {rating > 0 && (
                <p className="text-sm text-muted-foreground mt-2">
                  {rating >= 4
                    ? "Excelente"
                    : rating === 3
                      ? "Puede mejorar"
                      : "Mala experiencia"}
                </p>
              )}
            </div>
            <Button
              className="w-full"
              disabled={rating === 0}
              onClick={handleRatingSubmit}
            >
              {isPending ? (
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              ) : (
                <Send className="mr-2 h-4 w-4" />
              )}
              {rating >= 4 ? "Enviar reseña" : "Continuar"}
            </Button>
          </div>
        )}

        {step === "details" && (
          <div className="space-y-4">
            {rating === 3 && (
              <>
                <p className="text-sm font-medium">¿Qué podemos mejorar?</p>
                <div className="flex flex-wrap gap-2">
                  {improvementOptions.map((item) => (
                    <Badge
                      key={item}
                      variant="outline"
                      className={cn(
                        "cursor-pointer transition-colors",
                        selectedImprovements.includes(item) &&
                          "bg-amber-500/15 text-amber-400 border-amber-500/30"
                      )}
                      onClick={() => toggleImprovement(item)}
                    >
                      {item}
                    </Badge>
                  ))}
                </div>
              </>
            )}

            {rating <= 2 && (
              <p className="text-sm font-medium">Contanos qué pasó</p>
            )}

            <textarea
              className="w-full rounded-xl border border-border bg-muted/30 p-3 text-sm placeholder:text-muted-foreground focus:outline-none focus:ring-1 focus:ring-ring min-h-[100px] resize-none"
              placeholder={
                rating <= 2
                  ? "Tu feedback es importante para nosotros..."
                  : "¿Algo más que quieras decirnos? (opcional)"
              }
              value={comment}
              onChange={(e) => setComment(e.target.value)}
            />

            <Button className="w-full" onClick={handleSubmit} disabled={isPending}>
              {isPending ? (
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              ) : (
                <Send className="mr-2 h-4 w-4" />
              )}
              Enviar reseña
            </Button>
          </div>
        )}

        {step === "done" && (
          <div className="space-y-4 text-center py-2">
            <CheckCircle2 className="mx-auto h-12 w-12 text-emerald-400" />
            <div>
              <p className="font-semibold text-lg">Gracias por tu opinión</p>
              <p className="text-sm text-muted-foreground mt-1">
                Tu feedback nos ayuda a mejorar.
              </p>
            </div>

            {googleUrl && (
              <Button variant="outline" className="w-full" asChild>
                <a href={googleUrl} target="_blank" rel="noopener noreferrer">
                  <ExternalLink className="mr-2 h-4 w-4" />
                  Dejá una reseña en Google
                </a>
              </Button>
            )}

            <Button variant="secondary" className="w-full" onClick={handleNext}>
              {currentIndex < requests.length - 1 ? "Siguiente reseña" : "Listo"}
            </Button>
          </div>
        )}

        {/* Progress */}
        {requests.length > 1 && (
          <p className="text-xs text-muted-foreground text-center mt-4">
            {currentIndex + 1} de {requests.length}
          </p>
        )}
      </CardContent>
    </Card>
  )
}

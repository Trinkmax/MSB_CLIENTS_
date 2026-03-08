"use client"

import { useState } from "react"
import { ReviewFlow } from "@/components/review-flow"
import { Card, CardContent } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Star, MessageSquare } from "lucide-react"
import { format } from "date-fns"
import { es } from "date-fns/locale"
import type { ReviewRequest, ClientReview } from "@/lib/types/database"

interface Props {
  initialPending: ReviewRequest[]
  pastReviews: ClientReview[]
}

export function ReviewsPageClient({ initialPending, pastReviews }: Props) {
  const [pending, setPending] = useState(initialPending)
  const [completed, setCompleted] = useState(false)

  function handleComplete() {
    setPending([])
    setCompleted(true)
  }

  return (
    <div className="space-y-6">
      {/* Pending reviews */}
      {pending.length > 0 && !completed && (
        <div>
          <h3 className="text-sm font-semibold text-muted-foreground mb-3 uppercase tracking-wider">
            Pendientes ({pending.length})
          </h3>
          <ReviewFlow requests={pending} onComplete={handleComplete} />
        </div>
      )}

      {completed && (
        <Card className="border-emerald-500/20 bg-emerald-500/5">
          <CardContent className="p-4 text-center">
            <p className="text-sm font-medium text-emerald-300">
              Completaste todas tus reseñas pendientes
            </p>
          </CardContent>
        </Card>
      )}

      {pending.length === 0 && !completed && (
        <div className="rounded-xl border border-dashed p-8 text-center">
          <MessageSquare className="mx-auto h-10 w-10 text-muted-foreground/40 mb-3" />
          <p className="text-muted-foreground">No tenés reseñas pendientes.</p>
        </div>
      )}

      {/* Past reviews */}
      {pastReviews.length > 0 && (
        <div>
          <h3 className="text-sm font-semibold text-muted-foreground mb-3 uppercase tracking-wider">
            Reseñas pasadas ({pastReviews.length})
          </h3>
          <div className="space-y-2">
            {pastReviews.map((review) => (
              <Card key={review.id}>
                <CardContent className="p-3">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-1">
                      {[1, 2, 3, 4, 5].map((star) => (
                        <Star
                          key={star}
                          className={`h-3.5 w-3.5 ${
                            star <= review.rating
                              ? "fill-amber-400 text-amber-400"
                              : "text-muted-foreground/20"
                          }`}
                        />
                      ))}
                    </div>
                    <span className="text-xs text-muted-foreground">
                      {format(new Date(review.created_at), "d MMM yyyy", {
                        locale: es,
                      })}
                    </span>
                  </div>
                  {review.comment && (
                    <p className="text-sm text-muted-foreground mt-2">
                      {review.comment}
                    </p>
                  )}
                  {review.improvement_categories &&
                    review.improvement_categories.length > 0 && (
                      <div className="flex flex-wrap gap-1 mt-2">
                        {review.improvement_categories.map((cat) => (
                          <Badge key={cat} variant="outline" className="text-xs">
                            {cat}
                          </Badge>
                        ))}
                      </div>
                    )}
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}

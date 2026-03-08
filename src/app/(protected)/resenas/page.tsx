import { getClientReviews } from "@/lib/actions/data"
import { ReviewsPageClient } from "@/components/reviews-page-client"

export default async function ResenasPage() {
  const data = await getClientReviews()

  return (
    <main className="mx-auto max-w-lg px-4 py-6">
      <div className="mb-6">
        <h2 className="text-2xl font-bold">Reseñas</h2>
        <p className="text-sm text-muted-foreground mt-1">
          Tu opinión nos ayuda a mejorar.
        </p>
      </div>
      <ReviewsPageClient
        initialPending={data.pending}
        pastReviews={data.past}
      />
    </main>
  )
}

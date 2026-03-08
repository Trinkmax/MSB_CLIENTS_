"use server"

import { createServiceClient } from "@/lib/supabase/server"
import { getSession } from "@/lib/session"
import type {
  Visit,
  ClientPoints,
  PointTransaction,
  ClientReward,
  ClientLoyaltyState,
  ClientGoal,
  ReviewRequest,
  ClientReview,
  RewardCatalog,
  RewardsConfig,
} from "@/lib/types/database"

async function requireSession() {
  const clientId = await getSession()
  if (!clientId) throw new Error("No autenticado")
  return clientId
}

export async function getClientHistory(page = 0, limit = 20) {
  const clientId = await requireSession()
  const supabase = await createServiceClient()

  const from = page * limit
  const to = from + limit - 1

  const { data, count } = await supabase
    .from("visits")
    .select(
      "*, barber:staff(id, full_name), service:services(id, name, price), branch:branches(id, name)",
      { count: "exact" }
    )
    .eq("client_id", clientId)
    .order("completed_at", { ascending: false })
    .range(from, to)

  return {
    visits: (data ?? []) as unknown as Visit[],
    total: count ?? 0,
    hasMore: (count ?? 0) > to + 1,
  }
}

export async function getClientPoints() {
  const clientId = await requireSession()
  const supabase = await createServiceClient()

  const [pointsRes, txRes, loyaltyRes, goalsRes, configRes] = await Promise.all([
    supabase
      .from("client_points")
      .select("*")
      .eq("client_id", clientId),
    supabase
      .from("point_transactions")
      .select("*")
      .eq("client_id", clientId)
      .order("created_at", { ascending: false })
      .limit(50),
    supabase
      .from("client_loyalty_state")
      .select("*")
      .eq("client_id", clientId)
      .maybeSingle(),
    supabase
      .from("client_goals")
      .select("*, reward:reward_catalog(*)")
      .eq("client_id", clientId)
      .eq("is_completed", false)
      .order("created_at", { ascending: false }),
    supabase.from("rewards_config").select("*").eq("is_active", true).limit(1).maybeSingle(),
  ])

  const totalBalance = (pointsRes.data ?? []).reduce(
    (sum: number, p: ClientPoints) => sum + p.points_balance,
    0
  )
  const totalEarned = (pointsRes.data ?? []).reduce(
    (sum: number, p: ClientPoints) => sum + p.total_earned,
    0
  )

  return {
    points: pointsRes.data as ClientPoints[] | null,
    totalBalance,
    totalEarned,
    transactions: (txRes.data ?? []) as PointTransaction[],
    loyalty: loyaltyRes.data as ClientLoyaltyState | null,
    goals: (goalsRes.data ?? []) as unknown as ClientGoal[],
    config: configRes.data as RewardsConfig | null,
  }
}

export async function getClientRewards() {
  const clientId = await requireSession()
  const supabase = await createServiceClient()

  const [myRewardsRes, catalogRes] = await Promise.all([
    supabase
      .from("client_rewards")
      .select("*, reward:reward_catalog(*)")
      .eq("client_id", clientId)
      .order("created_at", { ascending: false }),
    supabase
      .from("reward_catalog")
      .select("*")
      .eq("is_active", true)
      .order("name"),
  ])

  const available = ((myRewardsRes.data ?? []) as unknown as ClientReward[]).filter(
    (r) => r.status === "available"
  )
  const redeemed = ((myRewardsRes.data ?? []) as unknown as ClientReward[]).filter(
    (r) => r.status === "redeemed"
  )

  return {
    available,
    redeemed,
    catalog: (catalogRes.data ?? []) as RewardCatalog[],
  }
}

export async function getClientReviews() {
  const clientId = await requireSession()
  const supabase = await createServiceClient()

  const [pendingRes, pastRes] = await Promise.all([
    supabase
      .from("review_requests")
      .select(
        "*, visit:visits(*, barber:staff(id, full_name), service:services(id, name), branch:branches(id, name, google_review_url))"
      )
      .eq("client_id", clientId)
      .eq("status", "pending")
      .order("created_at", { ascending: false }),
    supabase
      .from("client_reviews")
      .select("*")
      .eq("client_id", clientId)
      .order("created_at", { ascending: false })
      .limit(20),
  ])

  return {
    pending: (pendingRes.data ?? []) as unknown as ReviewRequest[],
    past: (pastRes.data ?? []) as unknown as ClientReview[],
  }
}

export async function submitReview(data: {
  reviewRequestId: string
  rating: number
  category: "high" | "improvement" | "low"
  comment?: string
  improvementCategories?: string[]
}) {
  const clientId = await requireSession()
  const supabase = await createServiceClient()

  const { data: request } = await supabase
    .from("review_requests")
    .select("*, branch:branches(google_review_url)")
    .eq("id", data.reviewRequestId)
    .eq("client_id", clientId)
    .maybeSingle()

  if (!request) {
    return { success: false, error: "Solicitud de reseña no encontrada" }
  }

  const { error: reviewError } = await supabase.from("client_reviews").insert({
    review_request_id: data.reviewRequestId,
    client_id: clientId,
    branch_id: request.branch_id,
    rating: data.rating,
    category: data.category,
    comment: data.comment ?? null,
    improvement_categories: data.improvementCategories ?? null,
    redirected_to_google: data.category === "high",
  })

  if (reviewError) {
    return { success: false, error: "Error al enviar la reseña" }
  }

  await supabase
    .from("review_requests")
    .update({ status: "completed" })
    .eq("id", data.reviewRequestId)

  if (data.category === "low") {
    await supabase.from("crm_cases").insert({
      review_id: data.reviewRequestId,
      client_id: clientId,
      branch_id: request.branch_id,
      status: "open",
    })
  }

  const googleUrl = (request as unknown as { branch: { google_review_url: string | null } }).branch
    ?.google_review_url

  return {
    success: true,
    redirectToGoogle: data.category === "high" && !!googleUrl,
    googleUrl: googleUrl ?? undefined,
  }
}

export async function changeMyBarber(queueEntryId: string, newBarberId: string) {
  const clientId = await requireSession()
  const supabase = await createServiceClient()

  const { data: entry } = await supabase
    .from("queue_entries")
    .select("id")
    .eq("id", queueEntryId)
    .eq("client_id", clientId)
    .eq("status", "waiting")
    .maybeSingle()

  if (!entry) {
    return { success: false, error: "Turno no encontrado o ya atendido" }
  }

  const { error } = await supabase
    .from("queue_entries")
    .update({ barber_id: newBarberId })
    .eq("id", queueEntryId)

  if (error) {
    return { success: false, error: "Error al cambiar barbero" }
  }

  return { success: true }
}

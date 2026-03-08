export type UserRole = "owner" | "admin" | "receptionist" | "barber"
export type QueueStatus = "waiting" | "in_progress" | "completed" | "cancelled"
export type PaymentMethod = "cash" | "card" | "transfer"
export type PointTxType = "earned" | "redeemed"
export type OccupancyLevel = "baja" | "media" | "alta"
export type ReviewRatingCategory = "high" | "improvement" | "low"
export type ReviewRequestStatus = "pending" | "completed" | "expired"
export type ClientRewardStatus = "available" | "redeemed" | "expired"
export type RewardType = "spin_prize" | "return_discount" | "milestone_free" | "manual"
export type CrmCaseStatus = "open" | "contacted" | "resolved" | "dismissed"

export interface Branch {
  id: string
  name: string
  address: string | null
  phone: string | null
  is_active: boolean
  google_review_url: string | null
  created_at: string
  updated_at: string
}

export interface Staff {
  id: string
  auth_user_id: string | null
  branch_id: string | null
  role: UserRole
  full_name: string
  email: string | null
  pin: string | null
  commission_pct: number
  is_active: boolean
  created_at: string
  updated_at: string
  branch?: Branch
}

export interface Client {
  id: string
  phone: string
  name: string
  auth_user_id: string | null
  notes: string | null
  created_at: string
  updated_at: string
  onboarding_spin_used_at: string | null
  last_login_at: string | null
}

export interface Service {
  id: string
  branch_id: string | null
  name: string
  price: number
  duration_minutes: number | null
  is_active: boolean
  created_at: string
  updated_at: string
}

export interface QueueEntry {
  id: string
  branch_id: string
  client_id: string
  barber_id: string | null
  status: QueueStatus
  position: number
  checked_in_at: string
  started_at: string | null
  completed_at: string | null
  created_at: string
  client?: Client
  barber?: Staff
}

export interface Visit {
  id: string
  branch_id: string
  client_id: string
  barber_id: string
  service_id: string | null
  queue_entry_id: string | null
  payment_method: PaymentMethod
  amount: number
  commission_pct: number
  commission_amount: number
  notes: string | null
  tags: string[] | null
  started_at: string
  completed_at: string
  created_at: string
  client?: Client
  barber?: Staff
  service?: Service
  branch?: Branch
}

export interface VisitPhoto {
  id: string
  visit_id: string
  storage_path: string
  order_index: number
  created_at: string
}

export interface BranchSignal {
  id: string
  branch_id: string
  occupancy_level: OccupancyLevel
  eta_minutes: number | null
  best_arrival_in_minutes: number | null
  suggestion_text: string | null
  active_barbers: number
  queue_size: number
  updated_at: string
}

export interface RewardsConfig {
  id: string
  branch_id: string | null
  points_per_visit: number
  redemption_threshold: number
  reward_description: string
  is_active: boolean
  created_at: string
  updated_at: string
}

export interface ClientPoints {
  id: string
  client_id: string
  branch_id: string | null
  points_balance: number
  total_earned: number
  total_redeemed: number
  updated_at: string
}

export interface PointTransaction {
  id: string
  client_id: string
  visit_id: string | null
  points: number
  type: PointTxType
  description: string | null
  created_at: string
}

export interface RewardCatalog {
  id: string
  name: string
  description: string | null
  type: RewardType
  discount_pct: number | null
  is_free_service: boolean
  stock: number | null
  spin_probability: number | null
  is_active: boolean
  valid_from: string | null
  valid_until: string | null
  created_at: string
  updated_at: string
}

export interface ClientReward {
  id: string
  client_id: string
  reward_id: string
  status: ClientRewardStatus
  source: RewardType
  qr_code: string
  redeemed_at: string | null
  redeemed_by: string | null
  expires_at: string | null
  created_at: string
  reward?: RewardCatalog
}

export interface ClientLoyaltyState {
  id: string
  client_id: string
  total_visits: number
  current_streak: number
  last_visit_at: string | null
  next_milestone_at: number
  updated_at: string
}

export interface ClientGoal {
  id: string
  client_id: string
  title: string
  description: string | null
  target_value: number
  current_value: number
  is_completed: boolean
  completed_at: string | null
  reward_id: string | null
  created_at: string
  reward?: RewardCatalog
}

export interface ReviewRequest {
  id: string
  client_id: string
  branch_id: string
  visit_id: string
  barber_id: string | null
  token: string
  status: ReviewRequestStatus
  created_at: string
  expires_at: string
  visit?: Visit
  barber?: Staff
  branch?: Branch
}

export interface ClientReview {
  id: string
  review_request_id: string
  client_id: string
  branch_id: string
  rating: number
  category: ReviewRatingCategory
  improvement_categories: string[] | null
  comment: string | null
  redirected_to_google: boolean
  created_at: string
}

export interface CrmCase {
  id: string
  review_id: string
  client_id: string
  branch_id: string
  status: CrmCaseStatus
  internal_notes: string | null
  resolved_at: string | null
  created_at: string
  updated_at: string
}

export interface AppSettings {
  id: string
  lost_client_days: number
  at_risk_client_days: number
  business_hours_open: string
  business_hours_close: string
  business_days: number[]
  updated_at: string
}

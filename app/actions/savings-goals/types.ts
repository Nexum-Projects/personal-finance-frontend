export type SavingsGoalStatus = "ACTIVE" | "ACHIEVED" | "CANCELLED"

export interface SavingsGoal {
  id: string
  name: string
  targetAmountCents: number
  targetDate: string | null
  priority: number
  status: SavingsGoalStatus
  cancelledAt: string | null
  accounts: { id: string; name: string; currentBalanceCents: number }[]
  allocatedCents: number
  progressPercent: number
  reachable: boolean
  monthlyRateCents: number
  projectedMonths: number | null
  /** `YYYY-MM`. */
  projectedDate: string | null
  monthsAheadOrBehind: number | null
  createdAt: string
  updatedAt: string
}

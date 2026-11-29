export type LoanDirection = "LENT" | "BORROWED"
export type LoanInterestModel = "NONE" | "FIXED_INSTALLMENT" | "ON_BALANCE"
export type InterestRatePeriod = "MONTHLY" | "ANNUAL"
export type LoanStatus = "OPEN" | "PAID" | "OVERDUE"

type AccountSummary = {
  id: string
  name: string
  accountType: string
  currentBalanceCents: number
}

export interface LoanPayment {
  id: string
  amountCents: number
  paymentDate: string
  note: string | null
  account: AccountSummary | null
  createdAt: string
  updatedAt: string
}

export interface LoanScheduleRow {
  number: number
  dueDate: string
  installmentCents: number
  interestCents: number
  principalCents: number
  balanceCents: number
}

export interface Loan {
  id: string
  personName: string
  direction: LoanDirection
  principalCents: number
  loanDate: string
  dueDate: string | null
  note: string | null
  account: AccountSummary | null
  interestModel: LoanInterestModel
  interestRatePercent: number | null
  interestRatePeriod: InterestRatePeriod | null
  termMonths: number | null
  paidCents: number
  pendingCents: number
  accruedInterestCents: number
  installmentCents: number | null
  totalToPayCents: number | null
  status: LoanStatus
  nextDueDate: string | null
  createdAt: string
  updatedAt: string
  schedule?: LoanScheduleRow[]
  payments?: LoanPayment[]
}

export interface LoanSearchParams {
  page?: number
  limit?: number
  order?: "ASC" | "DESC"
  orderBy?: "loanDate" | "principalCents" | "personName" | "createdAt"
  search?: string
  direction?: LoanDirection
  status?: LoanStatus
  pagination?: boolean
}

export interface LoanPageResponse {
  data: Loan[]
  meta: {
    page: number
    limit: number
    totalObjects: number
    totalPages: number
  }
}

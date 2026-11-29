import type { Account } from "../transactions/types"

export interface AccountSearchParams {
  page?: number
  limit?: number
  order?: "ASC" | "DESC"
  orderBy?:
    | "createdAt"
    | "updatedAt"
    | "name"
    | "accountType"
    | "currentBalanceCents"
  search?: string
  pagination?: boolean
  startDate?: string
  endDate?: string
}

export interface AccountPageMeta {
  page: number
  limit: number
  totalObjects: number
  totalPages: number
}

export interface AccountPageResponse {
  data: Account[]
  meta: AccountPageMeta
}

/** `GET /accounts/credit-cards`: la deuda es el saldo negativo; los campos de corte y pago son `null` sin días configurados. */
export interface CreditCardSummary {
  accountId: string
  name: string
  balanceCents: number
  debtCents: number
  creditLimitCents: number | null
  availableCents: number | null
  usagePercent: number | null
  statementDay: number | null
  paymentDueDay: number | null
  lastStatementDate: string | null
  spentSinceStatementCents: number | null
  statementBalanceCents: number | null
  paymentDueCents: number | null
  nextPaymentDate: string | null
  daysUntilPayment: number | null
}

export type { Account }

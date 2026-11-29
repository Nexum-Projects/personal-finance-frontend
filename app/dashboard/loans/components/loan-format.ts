import type {
  InterestRatePeriod,
  Loan,
  LoanInterestModel,
  LoanStatus,
} from "@/app/actions/loans"

const DAY_MS = 86_400_000

function monthlyRate(ratePercent: number, period: InterestRatePeriod) {
  const rate = ratePercent / 100
  return period === "ANNUAL" ? rate / 12 : rate
}

/**
 * Vista previa del formulario; replica `loan-calc.ts` del API (sistema francés,
 * la última cuota absorbe el redondeo) para que coincida con lo que se guardará.
 */
export function previewInterest(input: {
  principalCents: number
  model: LoanInterestModel
  ratePercent?: number | null
  period: InterestRatePeriod
  termMonths?: number | null
}):
  | {
      kind: "fixed"
      installmentCents: number
      totalCents: number
      months: number
    }
  | { kind: "onBalance"; firstMonthInterestCents: number }
  | null {
  const { principalCents, model, ratePercent, period, termMonths } = input
  if (model === "NONE" || ratePercent == null || principalCents <= 0) {
    return null
  }
  const r = monthlyRate(ratePercent, period)
  if (model === "ON_BALANCE") {
    return {
      kind: "onBalance",
      firstMonthInterestCents: Math.round(principalCents * r),
    }
  }
  if (!termMonths || termMonths < 1) return null
  const n = termMonths
  const installment = Math.round(
    r === 0
      ? principalCents / n
      : (principalCents * r) / (1 - Math.pow(1 + r, -n))
  )
  let balance = principalCents
  let total = 0
  for (let k = 1; k <= n; k++) {
    const interest = Math.round(balance * r)
    const principal = k === n ? balance : installment - interest
    balance -= principal
    total += principal + interest
  }
  return {
    kind: "fixed",
    installmentCents: installment,
    totalCents: total,
    months: n,
  }
}

export const STATUS_CLASS: Record<LoanStatus, string> = {
  OPEN: "bg-brand-soft text-brand",
  PAID: "bg-success/15 text-success",
  OVERDUE: "bg-destructive/10 text-destructive",
}

/** Monto del siguiente pago: la cuota (si la hay) sin pasar de lo pendiente. */
export function nextAmountCents(loan: Loan): number {
  return loan.installmentCents === null
    ? loan.pendingCents
    : Math.min(loan.installmentCents, loan.pendingCents)
}

export function daysUntil(isoDate: string, today: string): number {
  return Math.round((Date.parse(isoDate) - Date.parse(today)) / DAY_MS)
}

/** Préstamos sin saldar que tienen próxima fecha, de la más cercana a la más lejana. */
export function upcomingLoans(loans: Loan[]): Loan[] {
  return loans
    .filter((loan) => loan.status !== "PAID" && loan.nextDueDate)
    .sort((a, b) => (a.nextDueDate ?? "").localeCompare(b.nextDueDate ?? ""))
}

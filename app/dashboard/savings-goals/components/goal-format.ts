import type { SavingsGoal } from "@/app/actions/savings-goals"
import type { I18nKey } from "@/utils/i18n/messages"

type Translate = (
  key: I18nKey,
  vars?: Record<string, string | number>
) => string

/** `2028-03` → «mar 2028» en el idioma del usuario. */
export function formatYearMonth(yearMonth: string, locale: string): string {
  const [year, month] = yearMonth.split("-").map(Number)
  return new Intl.DateTimeFormat(locale, {
    month: "short",
    year: "numeric",
    timeZone: "UTC",
  }).format(new Date(Date.UTC(year, month - 1, 1)))
}

/** Línea de proyección de una meta activa; `null` en metas cerradas. */
export function projectionLine(
  goal: SavingsGoal,
  locale: string,
  t: Translate
): string | null {
  if (goal.status !== "ACTIVE") return null
  if (goal.reachable) return t("savingsGoals.reachable")
  if (goal.projectedMonths === null || goal.projectedDate === null) {
    return t("savingsGoals.noProjection")
  }
  const date = formatYearMonth(goal.projectedDate, locale)
  return goal.projectedMonths === 1
    ? t("savingsGoals.projectionOne", { date })
    : t("savingsGoals.projection", { months: goal.projectedMonths, date })
}

/** Adelanto o retraso respecto a la fecha deseada. */
export function scheduleLine(goal: SavingsGoal, t: Translate): string | null {
  if (goal.status !== "ACTIVE" || goal.monthsAheadOrBehind === null) return null
  if (goal.monthsAheadOrBehind === 0) return t("savingsGoals.onTime")
  return goal.monthsAheadOrBehind > 0
    ? t("savingsGoals.ahead", { months: goal.monthsAheadOrBehind })
    : t("savingsGoals.behind", { months: -goal.monthsAheadOrBehind })
}

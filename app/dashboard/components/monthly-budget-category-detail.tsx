"use client"

import { useEffect, useState } from "react"
import {
  getMonthlyBudgetsAnalyticsByMonthlyPeriod,
  type MonthlyBudgetAnalyticsByPeriodItem,
} from "@/app/actions/monthly-budgets/analytics"
import type { MonthlyPeriodAnalytics } from "@/app/actions/monthly-periods/analytics"
import { Button } from "@/components/ui/button"
import { useI18n } from "@/components/i18n/i18n-provider"
import { useUserPreferences } from "@/components/preferences/user-preferences-provider"
import { cn } from "@/lib/utils"
import { formatAmount } from "@/utils/helpers/format-amount"
import { formatPeriod } from "@/utils/helpers/humanize-month"

type BudgetDetails =
  | { status: "loading" }
  | { status: "error"; message?: string }
  | { status: "success"; budgets: MonthlyBudgetAnalyticsByPeriodItem[] }

export function MonthlyBudgetCategoryDetail({
  period,
}: Readonly<{ period: MonthlyPeriodAnalytics }>) {
  const { t } = useI18n()
  const { preferredCurrency, locale } = useUserPreferences()
  const [details, setDetails] = useState<BudgetDetails>({ status: "loading" })
  const [attempt, setAttempt] = useState(0)
  const { monthlyPeriodId } = period

  useEffect(() => {
    let active = true
    async function load() {
      try {
        const result =
          await getMonthlyBudgetsAnalyticsByMonthlyPeriod(monthlyPeriodId)
        if (!active) return
        setDetails(
          result.status === "success"
            ? { status: "success", budgets: result.data.data }
            : { status: "error", message: result.errors[0]?.message }
        )
      } catch {
        if (active) setDetails({ status: "error" })
      }
    }
    void load()
    return () => {
      active = false
    }
  }, [monthlyPeriodId, attempt])

  const money = (cents: number) =>
    formatAmount(cents, preferredCurrency, locale)
  return (
    <section
      className="space-y-3 border-t pt-4"
      aria-labelledby="monthly-budget-categories-title"
    >
      <h3 id="monthly-budget-categories-title" className="font-semibold">
        {t("dashboard.monthlyAnalytics.dialog.title", {
          period: `· ${formatPeriod(period.year, period.month, locale)}`,
        })}
      </h3>
      {details.status === "loading" && (
        <output className="block text-sm text-muted-foreground">
          {t("common.loading")}
        </output>
      )}
      {details.status === "error" && (
        <div className="space-y-2">
          <p role="alert" className="text-sm text-destructive">
            {details.message ?? t("dashboard.errors.budgets")}
          </p>
          <Button
            variant="outline"
            className="min-h-11"
            onClick={() => {
              setDetails({ status: "loading" })
              setAttempt(attempt + 1)
            }}
          >
            {t("dashboard.monthlyAnalytics.retry")}
          </Button>
        </div>
      )}
      {details.status === "success" && details.budgets.length === 0 && (
        <output className="block text-sm text-muted-foreground">
          {t("dashboard.monthlyAnalytics.dialog.empty")}
        </output>
      )}
      {details.status === "success" && details.budgets.length > 0 && (
        <ul className="grid gap-2 sm:grid-cols-2 xl:grid-cols-3">
          {details.budgets.map((budget) => {
            const over = budget.remainingCents < 0
            const budgeted = Math.max(1, budget.budgetedCents)
            const progress = Math.min(
              100,
              Math.max(0, (budget.spentCents / budgeted) * 100)
            )
            return (
              <li
                key={budget.monthlyBudgetId}
                className="min-w-0 space-y-2 rounded-lg bg-muted p-3"
              >
                <div className="flex flex-wrap items-baseline justify-between gap-x-2">
                  <p className="min-w-0 break-words text-sm font-medium">
                    {budget.categoryName}
                  </p>
                  <p
                    className={cn(
                      "min-w-0 break-words text-xs font-semibold tabular-nums",
                      over ? "text-destructive" : "text-success"
                    )}
                  >
                    {t(
                      over
                        ? "dashboard.monthlyAnalytics.exceeded"
                        : "dashboard.monthlyAnalytics.available",
                      { amount: money(Math.abs(budget.remainingCents)) }
                    )}
                  </p>
                </div>
                <dl className="flex flex-wrap gap-x-3 gap-y-1 text-xs text-muted-foreground">
                  <div className="flex flex-wrap gap-x-1">
                    <dt>{t("common.spent")}</dt>
                    <dd className="tabular-nums">{money(budget.spentCents)}</dd>
                  </div>
                  <div className="flex flex-wrap gap-x-1">
                    <dt>{t("common.budgeted")}</dt>
                    <dd className="tabular-nums">
                      {money(budget.budgetedCents)}
                    </dd>
                  </div>
                </dl>
                <div
                  aria-hidden="true"
                  className="h-1.5 overflow-hidden rounded-full bg-background"
                >
                  <div
                    className={cn(
                      "h-full rounded-full",
                      over ? "bg-destructive" : "bg-primary"
                    )}
                    style={{ width: `${progress}%` }}
                  />
                </div>
              </li>
            )
          })}
        </ul>
      )}
    </section>
  )
}

"use client"

import type { CategoryBreakdown } from "@/app/actions/analytics/types"
import { useI18n } from "@/components/i18n/i18n-provider"
import { useUserPreferences } from "@/components/preferences/user-preferences-provider"
import { cn } from "@/lib/utils"
import { formatAmount } from "@/utils/helpers/format-amount"

const visibleRows = 5

export function CategoryBreakdownChart({
  data,
  kind,
  loading,
}: Readonly<{
  data: CategoryBreakdown[]
  kind: "income" | "expense"
  loading: boolean
}>) {
  const { t } = useI18n()
  const { locale, preferredCurrency } = useUserPreferences()

  if (loading) {
    return (
      <output className="block py-8 text-center text-sm text-muted-foreground">
        {t("common.loading")}
      </output>
    )
  }

  if (data.length === 0) {
    return (
      <p className="py-8 text-center text-sm text-muted-foreground">
        {t("dashboard.trends.noData")}
      </p>
    )
  }

  const sorted = [...data].sort(
    (a, b) => b.totalAmountCents - a.totalAmountCents
  )
  const total = sorted.reduce((sum, entry) => sum + entry.totalAmountCents, 0)
  const money = (cents: number) =>
    formatAmount(cents, preferredCurrency, locale)
  // style "percent" spaces the sign differently per ICU (Node vs browser) and breaks hydration.
  const percentNumber = new Intl.NumberFormat(locale, {
    maximumFractionDigits: 1,
  })

  function renderRows(entries: CategoryBreakdown[]) {
    return (
      <ul className="divide-y divide-border">
        {entries.map((entry) => (
          <li key={entry.categoryId} className="space-y-1.5 py-2.5">
            <div className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1">
              <p className="min-w-0 flex-1 break-words text-sm font-medium">
                {entry.categoryName}
              </p>
              <p className="text-sm font-semibold tabular-nums">
                {money(entry.totalAmountCents)}
              </p>
            </div>
            <div className="flex items-center gap-3">
              <div
                aria-hidden="true"
                className="h-2 flex-1 overflow-hidden rounded-full bg-muted"
              >
                <div
                  className={cn(
                    "h-full rounded-full",
                    kind === "income" ? "bg-success" : "bg-primary"
                  )}
                  style={{
                    width: `${Math.max(0, Math.min(100, entry.percentage))}%`,
                  }}
                />
              </div>
              <span className="whitespace-nowrap text-xs tabular-nums text-muted-foreground">
                {percentNumber.format(entry.percentage)}% ·{" "}
                {t("common.transactionsCount", {
                  count: entry.transactionCount,
                })}
              </span>
            </div>
          </li>
        ))}
      </ul>
    )
  }

  return (
    <div className="space-y-3">
      <div
        className={cn(
          "rounded-lg p-3",
          kind === "income" ? "bg-success/10" : "bg-primary/10"
        )}
      >
        <p className="text-xs text-muted-foreground">
          {t("dashboard.charts.rangeTotal")}
        </p>
        <p className="break-words text-xl font-semibold tabular-nums tracking-tight">
          {money(total)}
        </p>
      </div>
      {renderRows(sorted.slice(0, visibleRows))}
      {sorted.length > visibleRows && (
        <details className="border-t">
          <summary className="cursor-pointer rounded-md py-3 text-sm font-medium text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
            {t("dashboard.charts.moreCategories", {
              count: sorted.length - visibleRows,
            })}
          </summary>
          {/* Capped height: a long list scrolls instead of stretching the card
              and leaving the neighbouring one with a large empty area. Browsers
              make a scroller without focusable children keyboard-focusable. */}
          <section
            className="max-h-72 overflow-y-auto overscroll-contain pr-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            aria-label={t("dashboard.charts.moreCategories", {
              count: sorted.length - visibleRows,
            })}
          >
            {renderRows(sorted.slice(visibleRows))}
          </section>
        </details>
      )}
    </div>
  )
}

"use client"

import { useState } from "react"
import { ArrowRight } from "lucide-react"
import { Button } from "@/components/ui/button"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { useI18n } from "@/components/i18n/i18n-provider"
import { useUserPreferences } from "@/components/preferences/user-preferences-provider"
import type { MonthlyPeriodAnalytics } from "@/app/actions/monthly-periods/analytics"
import { formatAmount } from "@/utils/helpers/format-amount"
import { formatPeriod, humanizeMonth } from "@/utils/helpers/humanize-month"
import { cn } from "@/lib/utils"
import { MonthlyBudgetCategoryDetail } from "./monthly-budget-category-detail"

type Props = Readonly<{
  data: MonthlyPeriodAnalytics[]
  currentYear: number
  onYearChange: (year: number) => void
  availableYears: number[]
  loading: boolean
  error: string | null
}>

const selectClass =
  "min-h-11 w-full rounded-md border border-input bg-background px-2 text-base text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"

export function MonthlyPeriodsAnalyticsTable({
  data,
  currentYear,
  onYearChange,
  availableYears,
  loading,
  error,
}: Props) {
  const { preferredCurrency, locale } = useUserPreferences()
  const { t } = useI18n()
  const [selectedId, setSelectedId] = useState<string>()
  const [showCategories, setShowCategories] = useState(false)
  const periods = data
    .filter((period) => period.year === currentYear)
    .sort((a, b) => a.month - b.month)
  const last = periods.at(-1)
  const selected =
    periods.find((period) => period.monthlyPeriodId === selectedId) ?? last
  const years = [...new Set([...availableYears, currentYear])].sort(
    (a, b) => b - a
  )
  const money = (cents: number) =>
    formatAmount(cents, preferredCurrency, locale)
  const periodLabel = (period: MonthlyPeriodAnalytics) =>
    formatPeriod(period.year, period.month, locale)
  const shortMonth = new Intl.DateTimeFormat(locale, { month: "short" })
  const rows = [
    {
      field: "initialSavingCents",
      label: t("dashboard.monthlyAnalytics.rows.initialSaving"),
    },
    {
      field: "incomeCents",
      label: t("dashboard.monthlyAnalytics.rows.income"),
    },
    {
      field: "expensesCents",
      label: t("dashboard.monthlyAnalytics.rows.expenses"),
    },
    {
      field: "balanceCents",
      label: t("dashboard.monthlyAnalytics.rows.balance"),
      description: t("dashboard.monthlyAnalytics.rows.balance.desc"),
    },
    {
      field: "finalSavingCents",
      label: t("dashboard.monthlyAnalytics.rows.finalSaving"),
      description: t("dashboard.monthlyAnalytics.rows.finalSaving.desc"),
    },
    {
      field: "accumulatedSavingCents",
      label: t("dashboard.monthlyAnalytics.rows.accumulatedSaving"),
      description: t("dashboard.monthlyAnalytics.rows.accumulatedSaving.desc"),
    },
  ] as const

  return (
    <div className="min-w-0 space-y-4">
      <div className="grid grid-cols-[minmax(0,1fr)_minmax(0,1.5fr)] gap-2 lg:flex">
        <label className="grid gap-1 text-sm font-medium lg:w-32">
          {t("common.year")}
          <select
            className={selectClass}
            value={currentYear}
            disabled={loading}
            onChange={(event) => {
              setSelectedId(undefined)
              setShowCategories(false)
              onYearChange(Number(event.target.value))
            }}
          >
            {years.map((year) => (
              <option key={year} value={year}>
                {year}
              </option>
            ))}
          </select>
        </label>
        {selected && !loading && !error && (
          <label className="grid gap-1 text-sm font-medium lg:hidden">
            {t("dashboard.monthlyAnalytics.month")}
            <select
              className={selectClass}
              value={selected.monthlyPeriodId}
              onChange={(event) => setSelectedId(event.target.value)}
            >
              {periods.map((period) => (
                <option
                  key={period.monthlyPeriodId}
                  value={period.monthlyPeriodId}
                >
                  {humanizeMonth(period.month, locale)}
                </option>
              ))}
            </select>
          </label>
        )}
      </div>

      {loading && (
        <output className="block py-4 text-muted-foreground">
          {t("common.loading")}
        </output>
      )}
      {!loading && error && (
        <div className="space-y-2">
          <p role="alert" className="text-destructive">
            {error}
          </p>
          <Button
            variant="outline"
            className="min-h-11"
            onClick={() => onYearChange(currentYear)}
          >
            {t("dashboard.monthlyAnalytics.retry")}
          </Button>
        </div>
      )}
      {!loading && !error && !selected && (
        <p className="rounded-md border p-4 text-muted-foreground">
          {t("dashboard.monthlyAnalytics.emptyForYear", { year: currentYear })}
        </p>
      )}
      {!loading && !error && selected && last && (
        <>
          <section className="space-y-3 lg:hidden">
            <div className="rounded-xl bg-primary/15 p-4">
              <p className="text-sm text-muted-foreground">
                {t("dashboard.monthlyAnalytics.rows.balance")}
              </p>
              <p
                className={cn(
                  "break-words text-2xl font-semibold tabular-nums",
                  selected.balanceCents < 0 && "text-destructive"
                )}
              >
                {money(selected.balanceCents)}
              </p>
            </div>
            <dl className="grid grid-cols-2 gap-2">
              {rows
                .filter((row) => row.field !== "balanceCents")
                .map((row) => (
                  <div
                    className="min-w-0 rounded-lg bg-muted p-2.5"
                    key={row.field}
                  >
                    <dt className="text-xs text-muted-foreground">
                      {row.label}
                    </dt>
                    <dd className="break-words font-medium tabular-nums">
                      {money(selected[row.field])}
                    </dd>
                  </div>
                ))}
            </dl>
            <Button
              type="button"
              className="min-h-11 w-full justify-between whitespace-normal text-left"
              aria-expanded={showCategories}
              aria-controls="monthly-budget-categories"
              onClick={() => setShowCategories(!showCategories)}
            >
              {showCategories
                ? t("dashboard.monthlyAnalytics.hideBudgets")
                : t("dashboard.monthlyAnalytics.viewBudgetsTooltip")}
              <ArrowRight aria-hidden="true" className="shrink-0" />
            </Button>
          </section>

          <div className="hidden overflow-hidden rounded-lg border lg:block">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead scope="col" className="sticky left-0 z-10 bg-card">
                    {t("common.concept")}
                  </TableHead>
                  {periods.map((period) => (
                    <TableHead
                      scope="col"
                      key={period.monthlyPeriodId}
                      className="p-1 text-right"
                    >
                      <Button
                        type="button"
                        variant="ghost"
                        className={cn(
                          "min-h-11 px-2",
                          showCategories &&
                            selected === period &&
                            "bg-primary/15 text-primary"
                        )}
                        aria-label={t(
                          "dashboard.monthlyAnalytics.viewBudgetsForPeriod",
                          { period: periodLabel(period) }
                        )}
                        aria-pressed={showCategories && selected === period}
                        onClick={() => {
                          setSelectedId(period.monthlyPeriodId)
                          setShowCategories(true)
                        }}
                      >
                        {shortMonth.format(new Date(2020, period.month - 1, 1))}
                      </Button>
                    </TableHead>
                  ))}
                  <TableHead scope="col" className="text-right font-semibold">
                    {t("common.total")}
                  </TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {rows.map((row) => {
                  const total =
                    row.field === "accumulatedSavingCents"
                      ? last.accumulatedSavingCents
                      : periods.reduce(
                          (sum, period) => sum + period[row.field],
                          0
                        )
                  const prominent =
                    row.field === "balanceCents" ||
                    row.field === "accumulatedSavingCents"
                  return (
                    <TableRow
                      key={row.field}
                      className={
                        prominent ? "bg-muted/50 font-medium" : undefined
                      }
                    >
                      <TableHead
                        scope="row"
                        className={cn(
                          "sticky left-0 z-10 min-w-[135px] py-2 text-foreground",
                          prominent ? "bg-muted" : "bg-card"
                        )}
                      >
                        {row.label}
                        {"description" in row && (
                          <span className="sr-only">. {row.description}</span>
                        )}
                      </TableHead>
                      {periods.map((period) => (
                        <TableCell
                          key={period.monthlyPeriodId}
                          className={cn(
                            "whitespace-nowrap px-2 py-2 text-right tabular-nums",
                            period[row.field] < 0 && "text-destructive"
                          )}
                        >
                          {money(period[row.field])}
                        </TableCell>
                      ))}
                      <TableCell
                        className={cn(
                          "whitespace-nowrap py-2 text-right font-semibold tabular-nums",
                          total < 0 && "text-destructive"
                        )}
                      >
                        {money(total)}
                      </TableCell>
                    </TableRow>
                  )
                })}
              </TableBody>
            </Table>
          </div>

          <div id="monthly-budget-categories" hidden={!showCategories}>
            {showCategories && (
              <MonthlyBudgetCategoryDetail
                key={selected.monthlyPeriodId}
                period={selected}
              />
            )}
          </div>
        </>
      )}
    </div>
  )
}

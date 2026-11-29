"use client"

import { useState, useEffect } from "react"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { DateRangePicker } from "./date-range-picker"
import { DashboardCharts } from "./dashboard-charts"
import { MonthlyPeriodsAnalyticsTable } from "./monthly-periods-analytics-table"
import { CreditCardsOverview } from "./credit-cards-overview"
import { SavingsGoalsOverview } from "../savings-goals/components/savings-goals-overview"
import type { SavingsGoal } from "@/app/actions/savings-goals"
import type { CreditCardSummary } from "@/app/actions/accounts"
import type { Loan } from "@/app/actions/loans"
import {
  getAnalyticsSummary,
  getExpenseCategoryBreakdown,
  getIncomeCategoryBreakdown,
  getTrends,
  getAccountBalanceBreakdown,
  type AnalyticsSummary,
  type CategoryBreakdown,
  type TrendData,
  type AccountBalanceBreakdown,
} from "@/app/actions/analytics"
import {
  getMonthlyPeriodsAnalytics,
  type MonthlyPeriodAnalytics,
} from "@/app/actions/monthly-periods/analytics"
import { formatAmount } from "@/utils/helpers/format-amount"
import { toast } from "sonner"
import { Wallet } from "lucide-react"
import { useUserPreferences } from "@/components/preferences/user-preferences-provider"
import { useI18n } from "@/components/i18n/i18n-provider"

interface DashboardContentProps {
  initialSummary: AnalyticsSummary | null
  initialExpenseCategories: CategoryBreakdown[]
  initialIncomeCategories: CategoryBreakdown[]
  initialTrends: TrendData[]
  initialTotalAccounts: number
  initialAccountBalanceBreakdown: AccountBalanceBreakdown[]
  initialMonthlyPeriodsAnalytics: MonthlyPeriodAnalytics[]
  initialMonthlyAnalyticsFailed: boolean
  initialAnalyticsYear: number
  availableYears: number[]
  creditCards: CreditCardSummary[]
  loans?: Loan[]
  savingsGoals?: SavingsGoal[]
}

export function DashboardContent({
  initialSummary,
  initialExpenseCategories,
  initialIncomeCategories,
  initialTrends,
  initialTotalAccounts,
  initialAccountBalanceBreakdown,
  initialMonthlyPeriodsAnalytics,
  initialMonthlyAnalyticsFailed,
  initialAnalyticsYear,
  availableYears,
  creditCards,
  loans = [],
  savingsGoals = [],
}: DashboardContentProps) {
  const { preferredCurrency, timeZoneIana } = useUserPreferences()
  const { t } = useI18n()
  const [isLoadingCharts, setIsLoadingCharts] = useState(false)
  const [summary, setSummary] = useState<AnalyticsSummary | null>(
    initialSummary
  )
  const [expenseCategories, setExpenseCategories] = useState<
    CategoryBreakdown[]
  >(initialExpenseCategories)
  const [incomeCategories, setIncomeCategories] = useState<CategoryBreakdown[]>(
    initialIncomeCategories
  )
  const [trends, setTrends] = useState<TrendData[]>(initialTrends)
  const [totalAccounts, setTotalAccounts] = useState(initialTotalAccounts)
  const [accountBalanceBreakdown, setAccountBalanceBreakdown] = useState<
    AccountBalanceBreakdown[]
  >(initialAccountBalanceBreakdown)
  const [monthlyPeriodsAnalytics, setMonthlyPeriodsAnalytics] = useState<
    MonthlyPeriodAnalytics[]
  >(initialMonthlyPeriodsAnalytics)
  const [analyticsYear, setAnalyticsYear] = useState(initialAnalyticsYear)
  const [isLoadingAnalytics, setIsLoadingAnalytics] = useState(false)
  const [analyticsError, setAnalyticsError] = useState(
    initialMonthlyAnalyticsFailed
  )

  // Calcular fechas por defecto (último mes)
  const getDateInTimeZone = (date: Date): string => {
    const formatter = new Intl.DateTimeFormat("en-CA", {
      timeZone: timeZoneIana,
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
    })
    return formatter.format(date)
  }

  const getDefaultDates = () => {
    const now = new Date()
    const endDate = new Date(now)
    const startDate = new Date(now)
    startDate.setMonth(startDate.getMonth() - 1)
    return {
      startDate: getDateInTimeZone(startDate),
      endDate: getDateInTimeZone(endDate),
    }
  }

  const [dateRange, setDateRange] = useState(getDefaultDates())
  const [groupBy, setGroupBy] = useState<"day" | "week" | "month" | "year">(
    "day"
  )

  useEffect(() => {
    let active = true
    setIsLoadingCharts(true)

    async function loadData() {
      try {
        const [
          summaryResult,
          expenseResult,
          incomeResult,
          trendsResult,
          balanceResult,
        ] = await Promise.all([
          getAnalyticsSummary({
            startDate: dateRange.startDate,
            endDate: dateRange.endDate,
          }),
          getExpenseCategoryBreakdown({
            startDate: dateRange.startDate,
            endDate: dateRange.endDate,
          }),
          getIncomeCategoryBreakdown({
            startDate: dateRange.startDate,
            endDate: dateRange.endDate,
          }),
          getTrends({
            startDate: dateRange.startDate,
            endDate: dateRange.endDate,
            groupBy: groupBy,
          }),
          getAccountBalanceBreakdown(),
        ])

        if (!active) return

        if (summaryResult.status === "success") {
          setSummary(summaryResult.data)
          setTotalAccounts(summaryResult.data.totalAccounts)
        } else {
          const firstError = summaryResult.errors?.[0]
          const errorMessage =
            firstError?.title ||
            firstError?.message ||
            t("dashboard.errors.summary")
          console.error(
            "Error al cargar resumen:",
            JSON.stringify(summaryResult.errors, null, 2)
          )
          toast.error(errorMessage, {
            description: firstError?.message || firstError?.title,
          })
        }

        if (expenseResult.status === "success") {
          setExpenseCategories(expenseResult.data)
        } else {
          const firstError = expenseResult.errors?.[0]
          const errorMessage =
            firstError?.title ||
            firstError?.message ||
            t("dashboard.errors.expenseCategories")
          console.error(
            "Error al cargar categorías de gastos:",
            JSON.stringify(expenseResult.errors, null, 2)
          )
          toast.error(errorMessage, {
            description: firstError?.message || firstError?.title,
          })
        }

        if (incomeResult.status === "success") {
          setIncomeCategories(incomeResult.data)
        } else {
          const firstError = incomeResult.errors?.[0]
          const errorMessage =
            firstError?.title ||
            firstError?.message ||
            t("dashboard.errors.incomeCategories")
          console.error(
            "Error al cargar categorías de ingresos:",
            JSON.stringify(incomeResult.errors, null, 2)
          )
          toast.error(errorMessage, {
            description: firstError?.message || firstError?.title,
          })
        }

        if (trendsResult.status === "success") {
          setTrends(trendsResult.data)
        } else {
          const firstError = trendsResult.errors?.[0]
          const errorMessage =
            firstError?.title ||
            firstError?.message ||
            t("dashboard.errors.trends")
          console.error(
            "Error al cargar tendencias:",
            JSON.stringify(trendsResult.errors, null, 2)
          )
          toast.error(errorMessage, {
            description: firstError?.message || firstError?.title,
          })
        }

        if (balanceResult.status === "success") {
          setAccountBalanceBreakdown(balanceResult.data)
        } else {
          const firstError = balanceResult.errors?.[0]
          const errorMessage =
            firstError?.title ||
            firstError?.message ||
            t("dashboard.errors.accountBalance")
          console.error(
            "Error al cargar balance por cuenta:",
            JSON.stringify(balanceResult.errors, null, 2)
          )
          toast.error(errorMessage, {
            description: firstError?.message || firstError?.title,
          })
        }
      } catch (error) {
        if (!active) return
        console.error("Error inesperado al cargar datos del dashboard:", error)
        toast.error(t("dashboard.errors.load"))
      } finally {
        if (active) setIsLoadingCharts(false)
      }
    }

    void loadData()
    return () => {
      active = false
    }
  }, [dateRange.startDate, dateRange.endDate, groupBy, t])

  const handleStartDateChange = (date: string) => {
    setDateRange((prev) => ({ ...prev, startDate: date }))
  }

  const handleEndDateChange = (date: string) => {
    setDateRange((prev) => ({ ...prev, endDate: date }))
  }

  return (
    <div className="space-y-6">
      {/* Header con selector de fechas */}
      <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <div>
          <h1 className="text-3xl font-bold text-foreground">
            {t("dashboard.title")}
          </h1>
          <p className="mt-1 text-muted-foreground">
            {t("dashboard.subtitle")}
          </p>
        </div>
        <div className="flex w-full items-center gap-4 md:w-auto">
          <DateRangePicker
            startDate={dateRange.startDate}
            endDate={dateRange.endDate}
            onStartDateChange={handleStartDateChange}
            onEndDateChange={handleEndDateChange}
          />
        </div>
      </div>

      {/* Cards Grid */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">
              {t("dashboard.cards.totalBalance")}
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-foreground">
              {summary
                ? formatAmount(summary.totalBalanceCents, preferredCurrency)
                : "$0.00"}
            </div>
            <p className="text-xs text-muted-foreground">
              {summary && summary.growthPercentage !== null
                ? t("dashboard.cards.growthFromPrev", {
                    value: `${summary.growthPercentage >= 0 ? "+" : ""}${summary.growthPercentage.toFixed(1)}`,
                  })
                : t("dashboard.cards.noComparative")}
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">
              {t("dashboard.cards.income")}
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-success">
              {summary
                ? formatAmount(summary.totalIncomeCents, preferredCurrency)
                : "$0.00"}
            </div>
            <p className="text-xs text-muted-foreground">
              {t("dashboard.cards.inRange")}
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">
              {t("dashboard.cards.expenses")}
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-destructive">
              {summary
                ? formatAmount(summary.totalExpensesCents, preferredCurrency)
                : "$0.00"}
            </div>
            <p className="text-xs text-muted-foreground">
              {t("dashboard.cards.inRange")}
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">
              {t("dashboard.cards.accounts")}
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-foreground">
              {totalAccounts}
            </div>
            <p className="text-xs text-muted-foreground">
              {t("dashboard.cards.activeAccounts")}
            </p>
          </CardContent>
        </Card>
      </div>

      <CreditCardsOverview cards={creditCards} loans={loans} />

      <SavingsGoalsOverview goals={savingsGoals} />

      {/* Cards adicionales */}
      <div className="grid gap-4 md:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>{t("dashboard.savings.title")}</CardTitle>
            <CardDescription>{t("dashboard.savings.subtitle")}</CardDescription>
          </CardHeader>
          <CardContent>
            <div
              className={`text-3xl font-bold ${
                summary && summary.savingsCents < 0
                  ? "text-destructive"
                  : "text-success"
              }`}
            >
              {summary
                ? formatAmount(summary.savingsCents, preferredCurrency)
                : "$0.00"}
            </div>
            <p className="mt-2 text-sm text-muted-foreground">
              {t("dashboard.savings.netAmount", {
                value: summary
                  ? formatAmount(summary.netAmountCents, preferredCurrency)
                  : "$0.00",
              })}
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>{t("dashboard.summary.title")}</CardTitle>
            <CardDescription>{t("dashboard.summary.subtitle")}</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-2 text-sm">
              <div className="flex justify-between">
                <span className="text-muted-foreground">
                  {t("dashboard.summary.income")}
                </span>
                <span className="font-medium text-success">
                  {summary
                    ? formatAmount(summary.totalIncomeCents, preferredCurrency)
                    : "$0.00"}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">
                  {t("dashboard.summary.expenses")}
                </span>
                <span className="font-medium text-destructive">
                  {summary
                    ? formatAmount(
                        summary.totalExpensesCents,
                        preferredCurrency
                      )
                    : "$0.00"}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">
                  {t("dashboard.summary.balance")}
                </span>
                <span className="font-medium">
                  {summary
                    ? formatAmount(summary.totalBalanceCents, preferredCurrency)
                    : "$0.00"}
                </span>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      <DashboardCharts
        trends={trends}
        expenses={expenseCategories}
        income={incomeCategories}
        accounts={accountBalanceBreakdown}
        groupBy={groupBy}
        onGroupChange={setGroupBy}
        loading={isLoadingCharts}
      />

      <Card>
        <CardHeader className="flex flex-row items-start gap-3 space-y-0 p-4 sm:p-6">
          <span className="rounded-lg bg-primary/15 p-2 text-primary">
            <Wallet className="h-5 w-5" aria-hidden="true" />
          </span>
          <div className="space-y-1">
            <CardTitle className="text-xl sm:text-2xl">
              {t("dashboard.monthlyAnalytics.title")}
            </CardTitle>
            <CardDescription>
              {t("dashboard.monthlyAnalytics.subtitle")}
            </CardDescription>
          </div>
        </CardHeader>
        <CardContent className="px-4 pb-4 sm:px-6 sm:pb-6">
          <MonthlyPeriodsAnalyticsTable
            data={monthlyPeriodsAnalytics}
            currentYear={analyticsYear}
            availableYears={availableYears}
            loading={isLoadingAnalytics}
            error={analyticsError ? t("dashboard.errors.monthlyPeriods") : null}
            onYearChange={async (year) => {
              setAnalyticsYear(year)
              setAnalyticsError(false)
              setIsLoadingAnalytics(true)
              try {
                const result = await getMonthlyPeriodsAnalytics({
                  year,
                  order: "DESC",
                })
                if (result.status === "success") {
                  setMonthlyPeriodsAnalytics(result.data.data)
                } else {
                  setAnalyticsError(true)
                }
              } catch {
                setAnalyticsError(true)
              } finally {
                setIsLoadingAnalytics(false)
              }
            }}
          />
        </CardContent>
      </Card>
    </div>
  )
}

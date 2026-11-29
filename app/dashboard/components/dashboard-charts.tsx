import {
  ArrowDownLeft,
  ArrowUpRight,
  ChartNoAxesCombined,
  WalletCards,
} from "lucide-react"
import type {
  AccountBalanceBreakdown,
  AnalyticsParams,
  CategoryBreakdown,
  TrendData,
} from "@/app/actions/analytics/types"
import { useI18n } from "@/components/i18n/i18n-provider"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { cn } from "@/lib/utils"
import { AccountBalanceChart } from "./account-balance-chart"
import { CategoryBreakdownChart } from "./category-breakdown-chart"
import { TrendsChart } from "./trends-chart"

const groups = [
  "day",
  "week",
  "month",
  "year",
] as const satisfies readonly AnalyticsParams["groupBy"][]
type Group = (typeof groups)[number]

export function DashboardCharts({
  trends,
  expenses,
  income,
  accounts,
  groupBy,
  onGroupChange,
  loading,
}: Readonly<{
  trends: TrendData[]
  expenses: CategoryBreakdown[]
  income: CategoryBreakdown[]
  accounts: AccountBalanceBreakdown[]
  groupBy: Group
  onGroupChange: (group: Group) => void
  loading: boolean
}>) {
  const { t } = useI18n()
  const categories = [
    {
      kind: "expense",
      title: "dashboard.pies.expensesByCategory",
      description: "dashboard.pies.expensesByCategory.subtitle",
      data: expenses,
      Icon: ArrowUpRight,
      iconStyle: "bg-primary/10 text-primary",
    },
    {
      kind: "income",
      title: "dashboard.pies.incomeByCategory",
      description: "dashboard.pies.incomeByCategory.subtitle",
      data: income,
      Icon: ArrowDownLeft,
      iconStyle: "bg-success/10 text-success",
    },
  ] as const

  return (
    <section
      className="grid min-w-0 grid-cols-1 gap-4 lg:grid-cols-2"
      aria-label={t("dashboard.charts.heading")}
    >
      <Card className="min-w-0 lg:col-span-2">
        <CardHeader className="gap-3 p-4 sm:flex-row sm:items-start sm:justify-between sm:space-y-0 sm:p-6">
          <div className="flex min-w-0 items-start gap-3">
            <span className="rounded-lg bg-primary/10 p-2 text-primary">
              <ChartNoAxesCombined aria-hidden="true" className="h-5 w-5" />
            </span>
            <div className="space-y-1">
              <CardTitle className="text-lg sm:text-xl">
                {t("dashboard.trends.title")}
              </CardTitle>
              <CardDescription>
                {t("dashboard.trends.subtitle")}
              </CardDescription>
            </div>
          </div>
          <fieldset className="flex w-full rounded-lg border bg-background p-0.5 sm:w-auto sm:shrink-0">
            <legend className="sr-only">{t("dashboard.trends.groupBy")}</legend>
            {groups.map((group) => (
              <button
                key={group}
                type="button"
                aria-pressed={group === groupBy}
                onClick={() => onGroupChange(group)}
                className={cn(
                  "min-h-11 flex-1 rounded-md px-3 text-sm font-medium focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                  group === groupBy
                    ? "bg-muted text-foreground shadow-[inset_0_0_0_1px_hsl(var(--border))]"
                    : "text-muted-foreground hover:text-foreground"
                )}
              >
                {t(`dashboard.trends.groupBy.${group}`)}
              </button>
            ))}
          </fieldset>
        </CardHeader>
        <CardContent className="px-4 pb-4 sm:px-6 sm:pb-6" aria-busy={loading}>
          <TrendsChart data={trends} groupBy={groupBy} loading={loading} />
        </CardContent>
      </Card>

      {categories.map(({ kind, title, description, data, Icon, iconStyle }) => (
        <Card key={kind} className="min-w-0">
          <CardHeader className="flex-row items-start gap-3 space-y-0 p-4 sm:p-6">
            <span className={`rounded-lg p-2 ${iconStyle}`}>
              <Icon aria-hidden="true" className="h-5 w-5" />
            </span>
            <div className="space-y-1">
              <CardTitle className="text-lg sm:text-xl">{t(title)}</CardTitle>
              <CardDescription>{t(description)}</CardDescription>
            </div>
          </CardHeader>
          <CardContent
            className="px-4 pb-4 sm:px-6 sm:pb-6"
            aria-busy={loading}
          >
            <CategoryBreakdownChart data={data} kind={kind} loading={loading} />
          </CardContent>
        </Card>
      ))}

      <Card className="min-w-0 lg:col-span-2">
        <CardHeader className="flex-row items-start gap-3 space-y-0 p-4 sm:p-6">
          <span className="rounded-lg bg-primary/10 p-2 text-primary">
            <WalletCards aria-hidden="true" className="h-5 w-5" />
          </span>
          <div className="space-y-1">
            <CardTitle className="text-lg sm:text-xl">
              {t("dashboard.pies.balanceByAccount")}
            </CardTitle>
            <CardDescription>
              {t("dashboard.pies.balanceByAccount.subtitle")}
            </CardDescription>
          </div>
        </CardHeader>
        <CardContent className="px-4 pb-4 sm:px-6 sm:pb-6" aria-busy={loading}>
          <AccountBalanceChart data={accounts} loading={loading} />
        </CardContent>
      </Card>
    </section>
  )
}

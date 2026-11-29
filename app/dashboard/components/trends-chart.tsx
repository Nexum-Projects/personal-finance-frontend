"use client"

import { useState } from "react"
import {
  CartesianGrid,
  Line,
  LineChart,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts"
import type { AnalyticsParams, TrendData } from "@/app/actions/analytics/types"
import { useI18n } from "@/components/i18n/i18n-provider"
import { useUserPreferences } from "@/components/preferences/user-preferences-provider"
import { cn } from "@/lib/utils"
import { formatAmount } from "@/utils/helpers/format-amount"

const series = [
  {
    key: "incomeCents",
    label: "dashboard.trends.series.income",
    color: "hsl(var(--success))",
  },
  {
    key: "expensesCents",
    label: "dashboard.trends.series.expenses",
    color: "#fb889e",
    dash: "6 4",
  },
  {
    key: "netAmountCents",
    label: "dashboard.trends.series.net",
    color: "hsl(var(--primary))",
    dash: "10 3 2 3",
  },
  {
    key: "savingsCents",
    label: "dashboard.trends.series.savings",
    color: "#c4a7ff",
    dash: "2 4",
  },
] as const

type SeriesKey = (typeof series)[number]["key"]
type GroupBy = NonNullable<AnalyticsParams["groupBy"]>

function dateFormatters(groupBy: GroupBy, locale: string) {
  if (groupBy === "year") {
    const year = new Intl.DateTimeFormat(locale, {
      timeZone: "UTC",
      year: "numeric",
    })
    return { short: year, full: year }
  }

  const monthOptions: Intl.DateTimeFormatOptions = {
    timeZone: "UTC",
    ...(groupBy !== "month" && { day: "numeric" }),
  }
  return {
    short: new Intl.DateTimeFormat(locale, { ...monthOptions, month: "short" }),
    full: new Intl.DateTimeFormat(locale, {
      ...monthOptions,
      month: "long",
      year: "numeric",
    }),
  }
}

export function TrendsChart({
  data,
  groupBy,
  loading,
}: Readonly<{ data: TrendData[]; groupBy: GroupBy; loading: boolean }>) {
  const { preferredCurrency, locale } = useUserPreferences()
  const { t } = useI18n()
  const [keys, setKeys] = useState<SeriesKey[]>([
    "incomeCents",
    "expensesCents",
  ])
  const [showData, setShowData] = useState(false)
  const visibleSeries = series.filter(({ key }) => keys.includes(key))

  function toggleSeries(key: SeriesKey) {
    setKeys((current) => {
      if (!current.includes(key)) return [...current, key]
      return current.length === 1
        ? current
        : current.filter((item) => item !== key)
    })
  }

  if (loading) {
    return (
      <output className="grid h-56 place-items-center text-center text-sm text-muted-foreground sm:h-72">
        {t("common.loading")}
      </output>
    )
  }

  if (data.length === 0) {
    return (
      <p className="py-12 text-center text-sm text-muted-foreground">
        {t("dashboard.trends.noData")}
      </p>
    )
  }

  const dates = dateFormatters(groupBy, locale)
  const compact = new Intl.NumberFormat(locale, {
    style: "currency",
    currency: preferredCurrency,
    notation: "compact",
    maximumFractionDigits: 1,
  })
  function dateLabel(value: string, formatter: Intl.DateTimeFormat) {
    const date = new Date(`${value.slice(0, 10)}T00:00:00Z`)
    return Number.isNaN(date.getTime()) ? value : formatter.format(date)
  }
  const money = (cents: number) =>
    formatAmount(cents, preferredCurrency, locale)
  const totals = data.reduce(
    (sum, row) => ({
      income: sum.income + row.incomeCents,
      expenses: sum.expenses + row.expensesCents,
    }),
    { income: 0, expenses: 0 }
  )
  const net = totals.income - totals.expenses
  const summary = [
    ["dashboard.trends.series.income", totals.income, "text-success"],
    ["dashboard.trends.series.expenses", totals.expenses, "text-rose-400"],
    ["dashboard.trends.series.net", net, net < 0 ? "text-rose-400" : ""],
  ] as const

  return (
    <div className="min-w-0 space-y-4">
      <dl className="grid gap-2 sm:grid-cols-3">
        {summary.map(([label, cents, color]) => (
          <div
            key={label}
            className="flex min-w-0 items-baseline justify-between gap-3 rounded-lg bg-muted px-3 py-2 sm:block sm:px-4 sm:py-3"
          >
            <dt className="text-xs text-muted-foreground">{t(label)}</dt>
            <dd
              className={cn(
                "break-words font-semibold tabular-nums sm:text-xl",
                color
              )}
            >
              {label.endsWith(".net") && cents > 0 ? "+" : ""}
              {money(cents)}
            </dd>
          </div>
        ))}
      </dl>
      <fieldset className="min-w-0">
        <legend className="sr-only">
          {t("dashboard.charts.visibleSeries")}
        </legend>
        <div className="flex flex-wrap gap-2">
          {series.map(({ key, label, color, ...pattern }) => {
            const active = keys.includes(key)
            return (
              <button
                key={key}
                type="button"
                aria-pressed={active}
                aria-disabled={active && keys.length === 1}
                onClick={() => toggleSeries(key)}
                className={cn(
                  "inline-flex min-h-11 items-center gap-2 rounded-full border px-3.5 text-sm font-medium focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                  active
                    ? "border-border bg-muted text-foreground"
                    : "border-dashed border-border text-muted-foreground hover:bg-muted"
                )}
              >
                <svg
                  aria-hidden="true"
                  width="16"
                  height="8"
                  className="shrink-0"
                >
                  <line
                    x1="0"
                    y1="4"
                    x2="16"
                    y2="4"
                    stroke={color}
                    strokeWidth="2"
                    strokeDasharray={
                      "dash" in pattern ? pattern.dash : undefined
                    }
                  />
                </svg>
                {t(label)}
              </button>
            )
          })}
        </div>
      </fieldset>
      <div className="h-56 min-w-0 rounded-lg bg-gradient-to-b from-primary/5 to-transparent sm:h-72">
        <ResponsiveContainer width="100%" height="100%" minWidth={0}>
          <LineChart
            data={data}
            accessibilityLayer
            margin={{ top: 14, right: 10, left: 0, bottom: 4 }}
          >
            <CartesianGrid vertical={false} stroke="hsl(var(--border))" />
            <XAxis
              dataKey="date"
              tickFormatter={(value: string) => dateLabel(value, dates.short)}
              tick={{ fill: "hsl(var(--muted-foreground))", fontSize: 11 }}
              axisLine={false}
              tickLine={false}
              tickMargin={7}
              minTickGap={20}
              interval="preserveStartEnd"
            />
            <YAxis
              width={59}
              tickCount={4}
              tickFormatter={(value: number) => compact.format(value / 100)}
              tick={{ fill: "hsl(var(--muted-foreground))", fontSize: 11 }}
              axisLine={false}
              tickLine={false}
              tickMargin={4}
            />
            <ReferenceLine y={0} stroke="hsl(var(--muted-foreground) / .45)" />
            <Tooltip
              contentStyle={{
                backgroundColor: "hsl(var(--popover))",
                borderColor: "hsl(var(--border))",
                borderRadius: 8,
                fontSize: 12,
              }}
              labelStyle={{
                color: "hsl(var(--popover-foreground))",
                fontWeight: 600,
              }}
              labelFormatter={(value) => dateLabel(String(value), dates.full)}
              formatter={(value) => money(Number(value))}
            />
            {visibleSeries.map(({ key, label, color, ...pattern }) => (
              <Line
                key={key}
                type="linear"
                dataKey={key}
                name={t(label)}
                stroke={color}
                strokeDasharray={"dash" in pattern ? pattern.dash : undefined}
                strokeWidth={2}
                dot={data.length <= 7 ? { r: 2.5 } : false}
                activeDot={{ r: 5 }}
                isAnimationActive={false}
              />
            ))}
          </LineChart>
        </ResponsiveContainer>
      </div>
      <details
        open={showData}
        onToggle={(event) => setShowData(event.currentTarget.open)}
        className="border-t"
      >
        <summary className="cursor-pointer rounded-md py-3 text-sm font-medium text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
          {t("dashboard.charts.showValues")}
        </summary>
        {showData && (
          <div className="overflow-x-auto">
            <table className="w-full border-collapse text-sm">
              <thead>
                <tr className="border-b text-muted-foreground">
                  <th scope="col" className="px-2 py-2 text-left">
                    {t("dashboard.charts.period")}
                  </th>
                  {visibleSeries.map(({ key, label }) => (
                    <th key={key} scope="col" className="px-2 py-2 text-right">
                      {t(label)}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {data.map((row) => (
                  <tr key={row.date} className="border-b">
                    <th scope="row" className="px-2 py-2 text-left font-medium">
                      {dateLabel(row.date, dates.full)}
                    </th>
                    {visibleSeries.map(({ key }) => (
                      <td
                        key={key}
                        className="whitespace-nowrap px-2 py-2 text-right tabular-nums"
                      >
                        {money(row[key])}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </details>
    </div>
  )
}

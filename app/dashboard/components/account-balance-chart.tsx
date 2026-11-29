"use client"

import { useState } from "react"
import type { AccountBalanceBreakdown } from "@/app/actions/analytics/types"
import { useI18n } from "@/components/i18n/i18n-provider"
import { useUserPreferences } from "@/components/preferences/user-preferences-provider"
import { cn } from "@/lib/utils"
import { formatAmount } from "@/utils/helpers/format-amount"
import { humanizeAccountType } from "@/utils/helpers/humanize-account-type"

export function AccountBalanceChart({
  data,
  loading,
}: Readonly<{ data: AccountBalanceBreakdown[]; loading: boolean }>) {
  const { t } = useI18n()
  const { locale, preferredCurrency, preferredLanguage } = useUserPreferences()
  const [excludedIds, setExcludedIds] = useState(() => new Set<string>())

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
        {t("dashboard.charts.noAccounts")}
      </p>
    )
  }

  const accounts = [...data].sort(
    (a, b) => Math.abs(b.balanceCents) - Math.abs(a.balanceCents)
  )
  const scale = Math.max(1, Math.abs(accounts[0].balanceCents))
  const selected = accounts.filter(
    (account) => !excludedIds.has(account.accountId)
  )
  const total = selected.reduce((sum, account) => sum + account.balanceCents, 0)
  const assets = selected.filter((account) => account.balanceCents > 0)
  const debts = selected.filter((account) => account.balanceCents < 0)
  const sum = (items: AccountBalanceBreakdown[]) =>
    items.reduce((value, account) => value + account.balanceCents, 0)
  const money = (cents: number) =>
    formatAmount(cents, preferredCurrency, locale)

  function toggleAccount(id: string) {
    setExcludedIds((previous) => {
      const next = new Set(previous)
      if (next.has(id)) next.delete(id)
      else next.add(id)
      return next
    })
  }

  return (
    <div className="min-w-0 space-y-4">
      <dl className="grid grid-cols-2 gap-2 lg:grid-cols-[1fr_1fr_1.3fr]">
        <div className="min-w-0 rounded-lg bg-muted px-3 py-2.5 sm:px-4 sm:py-3">
          <dt className="text-xs text-muted-foreground">
            {t("dashboard.charts.assets", { count: assets.length })}
          </dt>
          <dd className="break-words font-semibold tabular-nums sm:text-xl">
            {money(sum(assets))}
          </dd>
        </div>
        <div className="min-w-0 rounded-lg bg-muted px-3 py-2.5 sm:px-4 sm:py-3">
          <dt className="text-xs text-muted-foreground">
            {t("dashboard.charts.debts", { count: debts.length })}
          </dt>
          <dd className="break-words font-semibold tabular-nums text-rose-400 sm:text-xl">
            {money(sum(debts))}
          </dd>
        </div>
        <div className="col-span-2 min-w-0 rounded-lg bg-primary/15 px-3 py-2.5 sm:px-4 sm:py-3 lg:col-span-1">
          <dt className="text-xs text-muted-foreground">
            {t("dashboard.charts.selectedBalance")} · {selected.length}/
            {accounts.length}
          </dt>
          <dd>
            <output className="block break-words text-xl font-semibold tabular-nums tracking-tight sm:text-2xl">
              {money(total)}
            </output>
          </dd>
          {selected.length === 0 && (
            <p className="mt-1 text-sm text-muted-foreground">
              {t("dashboard.pies.balanceByAccount.noneSelected")}
            </p>
          )}
        </div>
      </dl>
      <div className="min-w-0">
        <ul className="grid border-t lg:grid-cols-2 lg:gap-x-8 [&>li]:border-b">
          {accounts.map((account) => {
            const checked = !excludedIds.has(account.accountId)
            const negative = account.balanceCents < 0
            const width = `${(Math.abs(account.balanceCents) / scale) * 100}%`
            return (
              <li key={account.accountId}>
                <label className="flex min-h-11 cursor-pointer gap-3 rounded-md p-2 focus-within:ring-2 focus-within:ring-ring hover:bg-muted/60">
                  <input
                    type="checkbox"
                    checked={checked}
                    aria-label={account.accountName}
                    onChange={() => toggleAccount(account.accountId)}
                    className="mt-1 h-4 w-4 shrink-0 accent-primary"
                  />
                  <span className="min-w-0 flex-1 space-y-2">
                    <span className="flex flex-wrap items-baseline justify-between gap-x-2 gap-y-1">
                      <span className="min-w-0 text-sm">
                        <span className="block break-words font-medium">
                          {account.accountName}
                        </span>
                        <span className="block text-xs text-muted-foreground">
                          {humanizeAccountType(
                            account.accountType,
                            preferredLanguage
                          )}
                        </span>
                      </span>
                      <span
                        className={cn(
                          "text-sm font-semibold tabular-nums",
                          negative && "text-rose-400"
                        )}
                      >
                        {money(account.balanceCents)}
                      </span>
                    </span>
                    <span
                      aria-hidden="true"
                      className="relative flex h-1.5 overflow-hidden rounded-full bg-muted"
                    >
                      <span className="flex w-1/2 justify-end">
                        {checked && negative && (
                          <span
                            className="rounded-l-full bg-rose-400"
                            style={{ width }}
                          />
                        )}
                      </span>
                      <span className="w-1/2">
                        {checked && !negative && (
                          <span
                            className="block h-full rounded-r-full bg-primary"
                            style={{ width }}
                          />
                        )}
                      </span>
                      <span className="absolute inset-y-0 left-1/2 w-px bg-muted-foreground/70" />
                    </span>
                  </span>
                </label>
              </li>
            )
          })}
        </ul>
      </div>
    </div>
  )
}

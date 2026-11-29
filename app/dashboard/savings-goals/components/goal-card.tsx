"use client"

import { PiggyBank } from "lucide-react"
import type { SavingsGoal } from "@/app/actions/savings-goals"
import { useI18n } from "@/components/i18n/i18n-provider"
import { useUserPreferences } from "@/components/preferences/user-preferences-provider"
import { cn } from "@/lib/utils"
import { formatAmount } from "@/utils/helpers/format-amount"
import { formatDateOnlyShort } from "@/utils/helpers/format-date-only"
import { GoalActions } from "./goal-actions"
import { projectionLine, scheduleLine } from "./goal-format"

const STATUS_CLASS = {
  ACTIVE: "bg-brand-soft text-brand",
  ACHIEVED: "bg-success/15 text-success",
  CANCELLED: "bg-muted text-muted-foreground",
} as const

type Props = Readonly<{ goal: SavingsGoal; compact?: boolean }>

/** Meta con barra de avance y proyección; `compact` es la versión del Inicio, sin acciones. */
export function GoalCard({ goal, compact = false }: Props) {
  const { t } = useI18n()
  const { preferredCurrency, locale, timeZoneIana } = useUserPreferences()
  const money = (cents: number) => formatAmount(cents, preferredCurrency)
  const projection = projectionLine(goal, locale, t)
  const schedule = scheduleLine(goal, t)
  const percent = Math.round(goal.progressPercent)

  return (
    <article
      className={cn(
        "flex gap-3",
        !compact && "rounded-2xl border bg-card p-4 shadow-sm"
      )}
    >
      <span className="grid h-9 w-9 flex-none place-items-center rounded-lg bg-brand-soft text-brand">
        <PiggyBank className="h-4 w-4" aria-hidden="true" />
      </span>
      <div className="min-w-0 flex-1 space-y-2">
        <div className="flex items-start justify-between gap-2">
          <div className="min-w-0">
            <h3 className="truncate font-medium">{goal.name}</h3>
            {!compact && (
              <p className="text-xs text-muted-foreground">
                {[
                  t("savingsGoals.priority", { priority: goal.priority }),
                  goal.targetDate &&
                    formatDateOnlyShort(goal.targetDate, timeZoneIana),
                ]
                  .filter(Boolean)
                  .join(" · ")}
              </p>
            )}
          </div>
          {!compact && (
            <span className="flex items-center gap-1">
              <span
                className={cn(
                  "inline-flex w-fit rounded-full px-2.5 py-0.5 text-xs font-medium",
                  STATUS_CLASS[goal.status]
                )}
              >
                {t(`savingsGoals.status.${goal.status}`)}
              </span>
              <GoalActions goal={goal} />
            </span>
          )}
        </div>
        <div className="flex items-baseline justify-between gap-2 text-sm">
          <span className="tabular-nums">
            {t("savingsGoals.progress", {
              allocated: money(goal.allocatedCents),
              target: money(goal.targetAmountCents),
            })}
          </span>
          <span className="font-semibold tabular-nums">
            {t("savingsGoals.percent", { percent })}
          </span>
        </div>
        <progress
          aria-label={goal.name}
          max={100}
          value={Math.min(100, Math.max(0, percent))}
          className={cn(
            "block h-2 w-full appearance-none overflow-hidden rounded-full bg-muted",
            "[&::-webkit-progress-bar]:bg-muted [&::-webkit-progress-value]:rounded-full",
            goal.reachable
              ? "[&::-moz-progress-bar]:bg-success [&::-webkit-progress-value]:bg-success"
              : "[&::-moz-progress-bar]:bg-brand [&::-webkit-progress-value]:bg-brand"
          )}
        />
        {projection && (
          <p className="text-sm text-muted-foreground">
            {projection}
            {schedule && ` · ${schedule}`}
          </p>
        )}
        {!compact && goal.accounts.length > 0 && (
          <p className="truncate text-xs text-muted-foreground">
            {t("savingsGoals.accounts", {
              names: goal.accounts.map((a) => a.name).join(", "),
            })}
          </p>
        )}
      </div>
    </article>
  )
}

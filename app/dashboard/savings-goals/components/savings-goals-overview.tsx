"use client"

import Link from "next/link"
import type { SavingsGoal } from "@/app/actions/savings-goals"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { useI18n } from "@/components/i18n/i18n-provider"
import { GoalCard } from "./goal-card"

/** Tarjeta del Inicio con las 3 metas activas de mayor prioridad; nada si no hay. */
export function SavingsGoalsOverview({
  goals,
}: Readonly<{ goals: SavingsGoal[] }>) {
  const { t } = useI18n()
  const top = goals.filter((goal) => goal.status === "ACTIVE").slice(0, 3)
  if (top.length === 0) return null

  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between space-y-0">
        <CardTitle>{t("savingsGoals.home.title")}</CardTitle>
        <Link
          href="/dashboard/savings-goals"
          className="text-sm text-muted-foreground hover:underline"
        >
          {t("savingsGoals.home.viewAll")}
        </Link>
      </CardHeader>
      <CardContent>
        <ul className="grid gap-5 md:grid-cols-3">
          {top.map((goal) => (
            <li key={goal.id}>
              <GoalCard goal={goal} compact />
            </li>
          ))}
        </ul>
      </CardContent>
    </Card>
  )
}

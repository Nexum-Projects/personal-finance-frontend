import Link from "next/link"
import { Plus } from "lucide-react"
import {
  findManySavingsGoals,
  type SavingsGoalStatus,
} from "@/app/actions/savings-goals"
import getSessionPreferences from "@/app/actions/auth/get-session-preferences"
import { PageContainer } from "@/components/display/containers/page-container"
import { PageHeader } from "@/components/display/page-header/page-header"
import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"
import { formatAmount } from "@/utils/helpers/format-amount"
import { getServerI18n } from "@/utils/i18n/server"
import { GoalCard } from "./components/goal-card"

type Props = Readonly<{ searchParams: Promise<{ status?: string }> }>

const FILTERS = ["ACTIVE", "ACHIEVED", "CANCELLED", "ALL"] as const

export default async function SavingsGoalsPage(props: Props) {
  const { t } = await getServerI18n()
  const { status: param } = await props.searchParams
  const filter = FILTERS.find((value) => value === param) ?? "ACTIVE"
  const [result, preferences] = await Promise.all([
    findManySavingsGoals(
      filter === "ALL" ? undefined : (filter as SavingsGoalStatus)
    ),
    getSessionPreferences(),
  ])

  const goals = result.status === "success" ? result.data : []
  const rate = goals[0]?.monthlyRateCents

  return (
    <PageContainer>
      <PageHeader
        title={t("savingsGoals.title")}
        description={t("savingsGoals.subtitle")}
        actions={
          <Button asChild>
            <Link href="/dashboard/savings-goals/new">
              <Plus className="mr-2 h-4 w-4" />
              {t("savingsGoals.new")}
            </Link>
          </Button>
        }
      />

      <nav
        aria-label={t("savingsGoals.title")}
        className="grid w-full grid-cols-4 rounded-full bg-muted p-1 sm:inline-flex sm:w-fit"
      >
        {FILTERS.map((value) => (
          <Link
            key={value}
            href={`/dashboard/savings-goals?status=${value}`}
            aria-current={value === filter ? "page" : undefined}
            className={cn(
              "rounded-full px-2 py-1.5 text-center text-sm font-medium transition-colors sm:px-4",
              value === filter
                ? "bg-background text-foreground shadow-sm"
                : "text-muted-foreground hover:text-foreground"
            )}
          >
            {t(`savingsGoals.filter.${value}`)}
          </Link>
        ))}
      </nav>

      {result.status === "error" ? (
        <p className="rounded-2xl border bg-card px-4 py-10 text-center text-muted-foreground">
          {t("savingsGoals.errorLoad")}
        </p>
      ) : (
        <>
          {rate !== undefined && filter === "ACTIVE" && (
            <p className="text-sm text-muted-foreground">
              {t("savingsGoals.rate", {
                amount: formatAmount(rate, preferences.preferredCurrency),
              })}
            </p>
          )}
          {goals.length === 0 ? (
            <p className="rounded-2xl border bg-card px-4 py-10 text-center text-muted-foreground">
              {filter === "ACTIVE"
                ? t("savingsGoals.emptyActive")
                : t("savingsGoals.empty")}
            </p>
          ) : (
            <section
              aria-label={t("savingsGoals.title")}
              className="grid gap-4 md:grid-cols-2"
            >
              {goals.map((goal) => (
                <GoalCard key={goal.id} goal={goal} />
              ))}
            </section>
          )}
        </>
      )}
    </PageContainer>
  )
}

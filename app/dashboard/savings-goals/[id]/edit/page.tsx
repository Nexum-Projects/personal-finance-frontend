import { notFound } from "next/navigation"
import { findSavingsGoal } from "@/app/actions/savings-goals"
import { PageContainer } from "@/components/display/containers/page-container"
import { PageHeader } from "@/components/display/page-header/page-header"
import { getServerI18n } from "@/utils/i18n/server"
import { GoalForm } from "../../components/goal-form"
import { loadAccounts } from "../../components/load-accounts"

type Props = Readonly<{ params: Promise<{ id: string }> }>

export default async function EditSavingsGoalPage(props: Props) {
  const { id } = await props.params
  const { t } = await getServerI18n()
  const [goal, accounts] = await Promise.all([
    findSavingsGoal(id),
    loadAccounts(),
  ])
  if (goal.status === "error") return notFound()

  return (
    <PageContainer>
      <PageHeader
        backTo={{
          href: "/dashboard/savings-goals",
          label: t("savingsGoals.backToList"),
        }}
        title={t("savingsGoals.editTitle")}
      />
      <GoalForm accounts={accounts} goal={goal.data} />
    </PageContainer>
  )
}

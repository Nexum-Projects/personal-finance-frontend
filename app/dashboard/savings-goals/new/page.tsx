import { PageContainer } from "@/components/display/containers/page-container"
import { PageHeader } from "@/components/display/page-header/page-header"
import { getServerI18n } from "@/utils/i18n/server"
import { GoalForm } from "../components/goal-form"
import { loadAccounts } from "../components/load-accounts"

export default async function NewSavingsGoalPage() {
  const { t } = await getServerI18n()
  return (
    <PageContainer>
      <PageHeader
        backTo={{
          href: "/dashboard/savings-goals",
          label: t("savingsGoals.backToList"),
        }}
        title={t("savingsGoals.newTitle")}
      />
      <GoalForm accounts={await loadAccounts()} />
    </PageContainer>
  )
}

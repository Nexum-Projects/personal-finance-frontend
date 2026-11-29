import { findBudgetTemplate } from "@/app/actions/budget-templates"
import { findManyCategories } from "@/app/actions/categories"
import { PageContainer } from "@/components/display/containers/page-container"
import { PageHeader } from "@/components/display/page-header/page-header"
import { getServerI18n } from "@/utils/i18n/server"
import { BudgetTemplateForm } from "./budget-template-form"
import { DeleteBudgetTemplateButton } from "./delete-budget-template-button"

export default async function BudgetTemplatePage() {
  const { t } = await getServerI18n()
  const [template, categories] = await Promise.all([
    findBudgetTemplate(),
    findManyCategories({
      page: 1,
      limit: 100,
      pagination: false,
      categoryType: "EXPENSE",
    }),
  ])

  return (
    <PageContainer>
      <PageHeader
        backTo={{
          href: "/dashboard/monthly-periods",
          label: t("monthlyPeriods.backToList"),
        }}
        title={t("monthlyPeriods.template.title")}
        description={t("monthlyPeriods.template.subtitle")}
        actions={
          template.status === "success" && template.data ? (
            <DeleteBudgetTemplateButton />
          ) : undefined
        }
      />
      {template.status === "error" || categories.status === "error" ? (
        <p className="rounded-xl border bg-card px-4 py-3 text-sm text-muted-foreground">
          {t("monthlyPeriods.template.errorLoad")}
        </p>
      ) : (
        <BudgetTemplateForm
          categories={categories.data.data}
          template={template.data}
        />
      )}
    </PageContainer>
  )
}

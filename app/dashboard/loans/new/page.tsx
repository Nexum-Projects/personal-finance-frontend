import { PageContainer } from "@/components/display/containers/page-container"
import { PageHeader } from "@/components/display/page-header/page-header"
import { getServerI18n } from "@/utils/i18n/server"
import { LoanForm } from "../components/loan-form"
import { loadLoanFormData } from "../components/load-form-data"

type Props = Readonly<{ searchParams: Promise<{ direction?: string }> }>

export default async function NewLoanPage(props: Props) {
  const { t } = await getServerI18n()
  const { direction } = await props.searchParams
  const { accounts, today } = await loadLoanFormData()

  return (
    <PageContainer>
      <PageHeader
        backTo={{ href: "/dashboard/loans", label: t("loans.backToList") }}
        title={t("loans.newTitle")}
      />
      <LoanForm
        accounts={accounts}
        today={today}
        defaultDirection={direction === "BORROWED" ? "BORROWED" : "LENT"}
      />
    </PageContainer>
  )
}

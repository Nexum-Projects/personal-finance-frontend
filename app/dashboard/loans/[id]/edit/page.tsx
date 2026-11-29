import { notFound } from "next/navigation"
import { findLoan } from "@/app/actions/loans"
import { PageContainer } from "@/components/display/containers/page-container"
import { PageHeader } from "@/components/display/page-header/page-header"
import { getServerI18n } from "@/utils/i18n/server"
import { LoanForm } from "../../components/loan-form"
import { loadLoanFormData } from "../../components/load-form-data"

type Props = Readonly<{ params: Promise<{ id: string }> }>

export default async function EditLoanPage(props: Props) {
  const { id } = await props.params
  const { t } = await getServerI18n()
  const [loan, { accounts, today }] = await Promise.all([
    findLoan(id),
    loadLoanFormData(),
  ])
  if (loan.status === "error") return notFound()

  return (
    <PageContainer>
      <PageHeader
        backTo={{
          href: `/dashboard/loans/${id}`,
          label: t("loans.backToDetail"),
        }}
        title={t("loans.editTitle")}
      />
      <LoanForm accounts={accounts} today={today} loan={loan.data} />
    </PageContainer>
  )
}

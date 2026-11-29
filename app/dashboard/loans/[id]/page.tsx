import type { Metadata } from "next"
import { notFound } from "next/navigation"
import { findLoan } from "@/app/actions/loans"
import getSessionPreferences from "@/app/actions/auth/get-session-preferences"
import { PageContainer } from "@/components/display/containers/page-container"
import { PageHeader } from "@/components/display/page-header/page-header"
import { PageSection } from "@/components/display/page-section/page-section"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { formatAmount } from "@/utils/helpers/format-amount"
import { formatDateOnlyShort } from "@/utils/helpers/format-date-only"
import { getServerI18n } from "@/utils/i18n/server"
import { timeZoneToIana } from "@/utils/user-preferences"
import { DetailLoanActions } from "../components/detail-loan-actions"
import { LoanPayments } from "../components/loan-payments"
import { LoanStatusBadge } from "../components/loans-table"
import { loadLoanFormData } from "../components/load-form-data"

type Props = Readonly<{ params: Promise<{ id: string }> }>

export async function generateMetadata(props: Props): Promise<Metadata> {
  const { id } = await props.params
  const { t } = await getServerI18n()
  const loan = await findLoan(id)
  return {
    title: loan.status === "success" ? loan.data.personName : t("loans.title"),
  }
}

export default async function LoanDetailPage(props: Props) {
  const { id } = await props.params
  const { t } = await getServerI18n()
  const [result, preferences, { accounts, today }] = await Promise.all([
    findLoan(id),
    getSessionPreferences(),
    loadLoanFormData(),
  ])
  if (result.status === "error") return notFound()

  const loan = result.data
  const timeZoneIana = timeZoneToIana(preferences.timeZone)
  const money = (cents: number) =>
    formatAmount(cents, preferences.preferredCurrency)
  const date = (value: string | null) =>
    value ? formatDateOnlyShort(value, timeZoneIana) : t("loans.detail.none")
  const modelLabel = t(`loans.interestModel.${loan.interestModel}`)
  const periodLabel = t(
    `loans.ratePeriod.${loan.interestRatePeriod ?? "MONTHLY"}`
  ).toLowerCase()
  const interest =
    loan.interestModel === "NONE"
      ? modelLabel
      : [
          modelLabel,
          t("loans.detail.rate", {
            rate: loan.interestRatePercent ?? 0,
            period: periodLabel,
          }),
        ].join(" · ")

  const fields: Parameters<typeof PageSection>[0]["fields"] = {
    direction: {
      label: t("loans.form.direction.label"),
      value: t(`loans.direction.${loan.direction}`),
    },
    status: {
      label: t("loans.table.status"),
      value: <LoanStatusBadge status={loan.status} />,
    },
    principal: {
      label: t("loans.detail.principal"),
      value: money(loan.principalCents),
    },
    paid: { label: t("loans.detail.paid"), value: money(loan.paidCents) },
    pending: {
      label: t("loans.detail.pending"),
      value: money(Math.max(0, loan.pendingCents)),
      classNames: { value: "font-semibold" },
    },
    interest: { label: t("loans.detail.interest"), value: interest },
    nextDue: {
      label: t("loans.detail.nextDue"),
      value: date(loan.nextDueDate),
    },
    loanDate: { label: t("loans.detail.loanDate"), value: date(loan.loanDate) },
    dueDate: { label: t("loans.detail.dueDate"), value: date(loan.dueDate) },
    account: {
      label: t("loans.detail.account"),
      value: loan.account?.name ?? t("loans.form.account.none"),
    },
  }
  if (loan.interestModel !== "NONE") {
    fields.accrued = {
      label: t("loans.detail.accruedInterest"),
      value: money(loan.accruedInterestCents),
    }
  }
  if (loan.installmentCents !== null) {
    fields.installment = {
      label: t("loans.detail.installment"),
      value: money(loan.installmentCents),
    }
  }
  if (loan.totalToPayCents !== null && loan.interestModel !== "NONE") {
    fields.total = {
      label: t("loans.detail.totalToPay"),
      value: money(loan.totalToPayCents),
    }
  }
  if (loan.note)
    fields.note = { label: t("loans.detail.note"), value: loan.note }

  const schedule = loan.schedule ?? []

  return (
    <PageContainer>
      <PageHeader
        actions={<DetailLoanActions loan={loan} />}
        backTo={{ href: "/dashboard/loans", label: t("loans.backToList") }}
        title={loan.personName}
      />

      <PageSection
        title={t("loans.detail.summary")}
        description={t("loans.detail.summaryDesc")}
        fields={fields}
      />

      <LoanPayments loan={loan} accounts={accounts} today={today} />

      {schedule.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle>{t("loans.schedule.title")}</CardTitle>
          </CardHeader>
          <CardContent className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>{t("loans.schedule.number")}</TableHead>
                  <TableHead>{t("loans.schedule.date")}</TableHead>
                  <TableHead className="text-right">
                    {t("loans.schedule.installment")}
                  </TableHead>
                  <TableHead className="text-right">
                    {t("loans.schedule.interest")}
                  </TableHead>
                  <TableHead className="text-right">
                    {t("loans.schedule.principal")}
                  </TableHead>
                  <TableHead className="text-right">
                    {t("loans.schedule.balance")}
                  </TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {schedule.map((row) => (
                  <TableRow key={row.number}>
                    <TableCell>{row.number}</TableCell>
                    <TableCell className="whitespace-nowrap">
                      {date(row.dueDate)}
                    </TableCell>
                    <TableCell className="text-right tabular-nums">
                      {money(row.installmentCents)}
                    </TableCell>
                    <TableCell className="text-right tabular-nums">
                      {money(row.interestCents)}
                    </TableCell>
                    <TableCell className="text-right tabular-nums">
                      {money(row.principalCents)}
                    </TableCell>
                    <TableCell className="text-right tabular-nums">
                      {money(row.balanceCents)}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      )}
    </PageContainer>
  )
}

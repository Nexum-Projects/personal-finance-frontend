"use client"

import { zodResolver } from "@hookform/resolvers/zod"
import { Loader2, Save } from "lucide-react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { useState } from "react"
import { useForm } from "react-hook-form"
import { toast } from "sonner"
import {
  createLoan,
  updateLoan,
  type Loan,
  type LoanDirection,
} from "@/app/actions/loans"
import { loanSchema, type LoanFormValues } from "@/app/actions/loans/schema"
import type { Account } from "@/app/actions/transactions/types"
import { FormSection } from "@/components/display/form/form-section"
import { useI18n } from "@/components/i18n/i18n-provider"
import { NumericField } from "@/components/inputs/rhf/numeric-field"
import { SelectField } from "@/components/inputs/rhf/select-field"
import { TextField } from "@/components/inputs/rhf/text-field"
import { useUserPreferences } from "@/components/preferences/user-preferences-provider"
import { Button } from "@/components/ui/button"
import { Form } from "@/components/ui/form"
import { formatAmount } from "@/utils/helpers/format-amount"
import { PREFERRED_CURRENCY_LABEL } from "@/utils/user-preferences"
import { notifyActionError } from "./notify-action-error"
import { previewInterest } from "./loan-format"

/** Radix Select no admite `""` como valor: «sin cuenta» viaja como este centinela. */
export const NO_ACCOUNT = "none"

type Props = Readonly<{
  accounts: Account[]
  loan?: Loan
  defaultDirection?: LoanDirection
  today: string
}>

function defaultsFor(
  loan: Loan | undefined,
  direction: LoanDirection,
  today: string
): LoanFormValues {
  return {
    personName: loan?.personName ?? "",
    direction: loan?.direction ?? direction,
    principal: loan ? loan.principalCents / 100 : (undefined as never),
    loanDate: loan?.loanDate ?? today,
    dueDate: loan?.dueDate ?? "",
    note: loan?.note ?? "",
    accountId: loan?.account?.id ?? "",
    interestModel: loan?.interestModel ?? "NONE",
    interestRatePercent: loan?.interestRatePercent ?? undefined,
    interestRatePeriod: loan?.interestRatePeriod ?? "MONTHLY",
    termMonths: loan?.termMonths ?? undefined,
  }
}

export function LoanForm({
  accounts,
  loan,
  defaultDirection = "LENT",
  today,
}: Props) {
  const { t } = useI18n()
  const router = useRouter()
  const { preferredCurrency } = useUserPreferences()
  const [isSubmitting, setIsSubmitting] = useState(false)
  const form = useForm<LoanFormValues>({
    resolver: zodResolver(loanSchema),
    defaultValues: defaultsFor(loan, defaultDirection, today),
  })

  const [model, principal, rate, period, term] = form.watch([
    "interestModel",
    "principal",
    "interestRatePercent",
    "interestRatePeriod",
    "termMonths",
  ])
  const money = (cents: number) => formatAmount(cents, preferredCurrency)
  const preview = previewInterest({
    principalCents: Math.round((principal ?? 0) * 100),
    model,
    ratePercent: rate,
    period,
    termMonths: term,
  })

  const onSubmit = async (values: LoanFormValues) => {
    setIsSubmitting(true)
    const result = loan
      ? await updateLoan(loan.id, values)
      : await createLoan(values)
    if (result.status === "error") {
      notifyActionError(
        result.errors[0],
        t(loan ? "loans.errorUpdate" : "loans.errorCreate"),
        router
      )
      setIsSubmitting(false)
      return
    }
    toast.success(t(loan ? "loans.toast.updated" : "loans.toast.created"))
    router.push(`/dashboard/loans/${result.data.id}`)
    router.refresh()
  }

  const accountOptions = [
    { value: NO_ACCOUNT, label: t("loans.form.account.none") },
    ...accounts.map((account) => ({ value: account.id, label: account.name })),
  ]

  return (
    <Form {...form}>
      <form className="grid space-y-8" onSubmit={form.handleSubmit(onSubmit)}>
        <FormSection
          title={t("loans.form.sectionTitle")}
          description={t("loans.form.sectionDesc")}
        >
          <SelectField
            control={form.control}
            name="direction"
            label={t("loans.form.direction.label")}
            description={t("loans.form.direction.desc")}
            disabled={Boolean(loan)}
            options={(["LENT", "BORROWED"] as const).map((value) => ({
              value,
              label: t(`loans.direction.${value}`),
            }))}
          />
          <TextField
            control={form.control}
            name="personName"
            label={t("loans.form.person.label")}
            placeholder={t("loans.form.person.placeholder")}
            type="text"
          />
          <NumericField
            control={form.control}
            name="principal"
            decimalScale={2}
            label={t("loans.form.amount.label")}
            description={t("loans.form.amount.desc", {
              currency: PREFERRED_CURRENCY_LABEL[preferredCurrency],
            })}
            placeholder="0.00"
          />
          <TextField
            control={form.control}
            name="loanDate"
            label={t("loans.form.loanDate.label")}
            type="date"
          />
          <TextField
            control={form.control}
            name="dueDate"
            label={t("loans.form.dueDate.label")}
            description={t("loans.form.dueDate.desc")}
            type="date"
          />
          <SelectField
            control={form.control}
            name="accountId"
            label={t("loans.form.account.label")}
            description={t("loans.form.account.desc")}
            placeholder={t("loans.form.account.none")}
            options={accountOptions}
            transformValue={(value) => (value === NO_ACCOUNT ? "" : value)}
          />
          <TextField
            control={form.control}
            name="note"
            label={t("loans.form.note.label")}
            placeholder={t("loans.form.note.placeholder")}
            type="text"
          />
        </FormSection>

        <FormSection
          title={t("loans.form.interestTitle")}
          description={t("loans.form.interestDesc")}
        >
          <SelectField
            control={form.control}
            name="interestModel"
            label={t("loans.form.interestModel.label")}
            description={t("loans.form.interestModel.desc")}
            options={(["NONE", "FIXED_INSTALLMENT", "ON_BALANCE"] as const).map(
              (value) => ({ value, label: t(`loans.interestModel.${value}`) })
            )}
          />
          {model !== "NONE" && (
            <>
              <NumericField
                control={form.control}
                name="interestRatePercent"
                decimalScale={4}
                label={t("loans.form.rate.label")}
                placeholder="2"
              />
              <SelectField
                control={form.control}
                name="interestRatePeriod"
                label={t("loans.form.period.label")}
                options={(["MONTHLY", "ANNUAL"] as const).map((value) => ({
                  value,
                  label: t(`loans.ratePeriod.${value}`),
                }))}
              />
            </>
          )}
          {model === "FIXED_INSTALLMENT" && (
            <NumericField
              control={form.control}
              name="termMonths"
              label={t("loans.form.term.label")}
              placeholder="12"
            />
          )}
          {preview && (
            <p
              className="rounded-xl bg-muted px-4 py-3 text-sm font-medium"
              aria-live="polite"
            >
              {preview.kind === "fixed"
                ? t("loans.preview.fixed", {
                    installment: money(preview.installmentCents),
                    months: preview.months,
                    total: money(preview.totalCents),
                  })
                : t("loans.preview.onBalance", {
                    interest: money(preview.firstMonthInterestCents),
                  })}
            </p>
          )}
        </FormSection>

        <div className="flex flex-row-reverse items-center justify-start gap-3">
          <Button type="submit" disabled={isSubmitting}>
            {isSubmitting ? (
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
            ) : (
              <Save className="mr-2 h-4 w-4" />
            )}
            {t("common.save")}
          </Button>
          <Button asChild variant="outline" disabled={isSubmitting}>
            <Link
              href={loan ? `/dashboard/loans/${loan.id}` : "/dashboard/loans"}
            >
              {t("common.cancel")}
            </Link>
          </Button>
        </div>
      </form>
    </Form>
  )
}

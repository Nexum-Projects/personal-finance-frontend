"use client"

import { zodResolver } from "@hookform/resolvers/zod"
import { Loader2, Pencil, Plus, Trash2 } from "lucide-react"
import { useRouter } from "next/navigation"
import { useState } from "react"
import { useForm } from "react-hook-form"
import { toast } from "sonner"
import {
  createLoanPayment,
  removeLoanPayment,
  updateLoanPayment,
  type Loan,
  type LoanPayment,
} from "@/app/actions/loans"
import {
  loanPaymentSchema,
  type LoanPaymentFormValues,
} from "@/app/actions/loans/schema"
import type { Account } from "@/app/actions/transactions/types"
import { useI18n } from "@/components/i18n/i18n-provider"
import { NumericField } from "@/components/inputs/rhf/numeric-field"
import { SelectField } from "@/components/inputs/rhf/select-field"
import { TextField } from "@/components/inputs/rhf/text-field"
import { useUserPreferences } from "@/components/preferences/user-preferences-provider"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Form } from "@/components/ui/form"
import { useConfirmationDialogStore } from "@/stores/confirmation-dialog-store"
import { formatAmount } from "@/utils/helpers/format-amount"
import { formatDateOnlyShort } from "@/utils/helpers/format-date-only"
import { NO_ACCOUNT } from "./loan-form"
import { nextAmountCents } from "./loan-format"
import { notifyActionError } from "./notify-action-error"

type Props = Readonly<{ loan: Loan; accounts: Account[]; today: string }>

/** `undefined`: cerrado; `null`: alta; un abono: edición. */
type Editing = LoanPayment | null | undefined

export function LoanPayments({ loan, accounts, today }: Props) {
  const { t } = useI18n()
  const router = useRouter()
  const { preferredCurrency, timeZoneIana } = useUserPreferences()
  const { confirmationDialog } = useConfirmationDialogStore()
  const [editing, setEditing] = useState<Editing>(undefined)
  const money = (cents: number) => formatAmount(cents, preferredCurrency)
  const payments = loan.payments ?? []

  const remove = (payment: LoanPayment) =>
    confirmationDialog({
      title: t("loans.actions.delete"),
      description: t("loans.payments.confirmDelete", {
        amount: money(payment.amountCents),
      }),
      actions: {
        confirm: t("loans.confirmDelete.confirm"),
        cancel: t("loans.confirmDelete.cancel"),
      },
      onConfirm: async () => {
        const result = await removeLoanPayment(loan.id, payment.id)
        if (result.status === "error") {
          notifyActionError(
            result.errors[0],
            t("loans.payments.errorDelete"),
            router
          )
          return
        }
        toast.success(t("loans.toast.paymentDeleted"))
        router.refresh()
      },
    })

  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between space-y-0">
        <CardTitle>{t("loans.payments.title")}</CardTitle>
        {loan.status !== "PAID" && (
          <Button size="sm" onClick={() => setEditing(null)}>
            <Plus className="mr-2 h-4 w-4" />
            {t("loans.payments.new")}
          </Button>
        )}
      </CardHeader>
      <CardContent>
        {payments.length === 0 ? (
          <p className="text-sm text-muted-foreground">
            {t("loans.payments.empty")}
          </p>
        ) : (
          <ul className="divide-y divide-dashed">
            {payments.map((payment) => (
              <li key={payment.id} className="flex items-center gap-3 py-3">
                <span className="min-w-0 flex-1">
                  <span className="block font-semibold tabular-nums">
                    {money(payment.amountCents)}
                  </span>
                  <span className="block truncate text-xs text-muted-foreground">
                    {[
                      formatDateOnlyShort(payment.paymentDate, timeZoneIana),
                      payment.account?.name,
                      payment.note,
                    ]
                      .filter(Boolean)
                      .join(" · ")}
                  </span>
                </span>
                <Button
                  size="icon"
                  variant="ghost"
                  aria-label={t("loans.payments.editTitle")}
                  onClick={() => setEditing(payment)}
                >
                  <Pencil className="h-4 w-4" />
                </Button>
                <Button
                  size="icon"
                  variant="ghost"
                  aria-label={t("loans.actions.delete")}
                  onClick={() => remove(payment)}
                >
                  <Trash2 className="h-4 w-4" />
                </Button>
              </li>
            ))}
          </ul>
        )}
      </CardContent>

      <Dialog
        open={editing !== undefined}
        onOpenChange={(open) => !open && setEditing(undefined)}
      >
        <DialogContent>
          <DialogHeader>
            <DialogTitle>
              {editing
                ? t("loans.payments.editTitle")
                : t("loans.payments.new")}
            </DialogTitle>
          </DialogHeader>
          {editing !== undefined && (
            <PaymentForm
              key={editing?.id ?? "new"}
              loan={loan}
              payment={editing}
              accounts={accounts}
              today={today}
              onDone={() => {
                setEditing(undefined)
                router.refresh()
              }}
            />
          )}
        </DialogContent>
      </Dialog>
    </Card>
  )
}

function PaymentForm({
  loan,
  payment,
  accounts,
  today,
  onDone,
}: Readonly<{
  loan: Loan
  payment: LoanPayment | null
  accounts: Account[]
  today: string
  onDone: () => void
}>) {
  const { t } = useI18n()
  const router = useRouter()
  const [isSubmitting, setIsSubmitting] = useState(false)
  const form = useForm<LoanPaymentFormValues>({
    resolver: zodResolver(loanPaymentSchema),
    defaultValues: {
      amount: (payment?.amountCents ?? nextAmountCents(loan)) / 100,
      paymentDate: payment?.paymentDate ?? today,
      accountId: payment
        ? (payment.account?.id ?? "")
        : (loan.account?.id ?? ""),
      note: payment?.note ?? "",
    },
  })

  const onSubmit = async (values: LoanPaymentFormValues) => {
    setIsSubmitting(true)
    const result = payment
      ? await updateLoanPayment(loan.id, payment.id, values)
      : await createLoanPayment(loan.id, values)
    setIsSubmitting(false)
    if (result.status === "error") {
      notifyActionError(result.errors[0], t("loans.payments.errorSave"), router)
      return
    }
    toast.success(t("loans.toast.paymentSaved"))
    onDone()
  }

  return (
    <Form {...form}>
      <form className="grid gap-4" onSubmit={form.handleSubmit(onSubmit)}>
        <NumericField
          control={form.control}
          name="amount"
          decimalScale={2}
          label={t("loans.payments.amount")}
          placeholder="0.00"
        />
        <TextField
          control={form.control}
          name="paymentDate"
          label={t("loans.payments.date")}
          type="date"
        />
        <SelectField
          control={form.control}
          name="accountId"
          label={t("loans.payments.account")}
          description={t(`loans.payments.accountDesc.${loan.direction}`)}
          placeholder={t("loans.form.account.none")}
          options={[
            { value: NO_ACCOUNT, label: t("loans.form.account.none") },
            ...accounts.map((a) => ({ value: a.id, label: a.name })),
          ]}
          transformValue={(value) => (value === NO_ACCOUNT ? "" : value)}
        />
        <TextField
          control={form.control}
          name="note"
          label={t("loans.payments.note")}
          type="text"
        />
        <Button type="submit" disabled={isSubmitting}>
          {isSubmitting && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
          {t("common.save")}
        </Button>
      </form>
    </Form>
  )
}

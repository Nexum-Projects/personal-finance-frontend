"use client"

import { zodResolver } from "@hookform/resolvers/zod"
import { Loader2, Save } from "lucide-react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { useState } from "react"
import { useForm } from "react-hook-form"
import { toast } from "sonner"
import {
  createSavingsGoal,
  updateSavingsGoal,
  type SavingsGoal,
} from "@/app/actions/savings-goals"
import {
  savingsGoalSchema,
  type SavingsGoalFormValues,
} from "@/app/actions/savings-goals/schema"
import type { Account } from "@/app/actions/transactions/types"
import { FormSection } from "@/components/display/form/form-section"
import { useI18n } from "@/components/i18n/i18n-provider"
import { NumericField } from "@/components/inputs/rhf/numeric-field"
import { TextField } from "@/components/inputs/rhf/text-field"
import { useUserPreferences } from "@/components/preferences/user-preferences-provider"
import { Button } from "@/components/ui/button"
import {
  Form,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form"
import { formatAmount } from "@/utils/helpers/format-amount"
import { handleAuthError } from "@/utils/helpers/handle-auth-error"
import { parseApiError } from "@/utils/helpers/parse-api-error"
import { PREFERRED_CURRENCY_LABEL } from "@/utils/user-preferences"

type Props = Readonly<{ accounts: Account[]; goal?: SavingsGoal }>

/** Cuentas de ahorro e inversión primero: son las candidatas naturales. */
const SAVINGS_FIRST = new Set(["SAVINGS", "INVESTMENT"])

const toggle = (ids: string[], id: string) =>
  ids.includes(id) ? ids.filter((value) => value !== id) : [...ids, id]

export function GoalForm({ accounts, goal }: Props) {
  const { t } = useI18n()
  const router = useRouter()
  const { preferredCurrency } = useUserPreferences()
  const [isSubmitting, setIsSubmitting] = useState(false)
  const form = useForm<SavingsGoalFormValues>({
    resolver: zodResolver(savingsGoalSchema),
    defaultValues: {
      name: goal?.name ?? "",
      target: goal ? goal.targetAmountCents / 100 : (undefined as never),
      targetDate: goal?.targetDate ?? "",
      priority: goal?.priority,
      accountIds: goal?.accounts.map((a) => a.id) ?? [],
    },
  })
  const sortedAccounts = [...accounts].sort(
    (a, b) =>
      Number(SAVINGS_FIRST.has(b.accountType)) -
      Number(SAVINGS_FIRST.has(a.accountType))
  )

  const onSubmit = async (values: SavingsGoalFormValues) => {
    setIsSubmitting(true)
    const result = goal
      ? await updateSavingsGoal(goal.id, values)
      : await createSavingsGoal(values)
    if (result.status === "error") {
      setIsSubmitting(false)
      if (handleAuthError(result.errors[0], router)) return
      const error = parseApiError(
        result.errors[0] || t("savingsGoals.errorSave")
      )
      toast.error(error.title, { description: error.description })
      return
    }
    toast.success(t("savingsGoals.toast.saved"))
    router.push("/dashboard/savings-goals")
    router.refresh()
  }

  return (
    <Form {...form}>
      <form className="grid space-y-8" onSubmit={form.handleSubmit(onSubmit)}>
        <FormSection
          title={t("savingsGoals.form.sectionTitle")}
          description={t("savingsGoals.form.sectionDesc")}
        >
          <TextField
            control={form.control}
            name="name"
            label={t("savingsGoals.form.name.label")}
            placeholder={t("savingsGoals.form.name.placeholder")}
            type="text"
          />
          <NumericField
            control={form.control}
            name="target"
            decimalScale={2}
            label={t("savingsGoals.form.target.label")}
            description={t("savingsGoals.form.target.desc", {
              currency: PREFERRED_CURRENCY_LABEL[preferredCurrency],
            })}
            placeholder="0.00"
          />
          <TextField
            control={form.control}
            name="targetDate"
            label={t("savingsGoals.form.targetDate.label")}
            description={t("savingsGoals.form.targetDate.desc")}
            type="date"
          />
          <NumericField
            control={form.control}
            name="priority"
            label={t("savingsGoals.form.priority.label")}
            description={t("savingsGoals.form.priority.desc")}
            placeholder="1"
          />
        </FormSection>

        <FormSection
          title={t("savingsGoals.form.accountsTitle")}
          description={t("savingsGoals.form.accountsDesc")}
        >
          <FormField
            control={form.control}
            name="accountIds"
            render={({ field }) => (
              <FormItem>
                <FormLabel className="sr-only">
                  {t("savingsGoals.form.accountsTitle")}
                </FormLabel>
                <div className="grid gap-2">
                  {sortedAccounts.map((account) => {
                    const checked = field.value.includes(account.id)
                    return (
                      <label
                        key={account.id}
                        className="flex cursor-pointer items-center gap-3 rounded-xl border bg-card px-4 py-3 has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-ring"
                      >
                        <input
                          type="checkbox"
                          className="h-4 w-4 accent-[hsl(var(--brand))]"
                          checked={checked}
                          onChange={() =>
                            field.onChange(toggle(field.value, account.id))
                          }
                        />
                        <span className="min-w-0 flex-1 truncate font-medium">
                          {account.name}
                        </span>
                        <span className="text-sm tabular-nums text-muted-foreground">
                          {formatAmount(
                            account.currentBalanceCents,
                            preferredCurrency
                          )}
                        </span>
                      </label>
                    )
                  })}
                </div>
                <FormMessage />
              </FormItem>
            )}
          />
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
            <Link href="/dashboard/savings-goals">{t("common.cancel")}</Link>
          </Button>
        </div>
      </form>
    </Form>
  )
}

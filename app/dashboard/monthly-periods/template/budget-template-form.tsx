"use client"

import { zodResolver } from "@hookform/resolvers/zod"
import { Loader2, Plus, Save, X } from "lucide-react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { useState } from "react"
import { useFieldArray, useForm } from "react-hook-form"
import { toast } from "sonner"
import {
  saveBudgetTemplate,
  type BudgetTemplate,
} from "@/app/actions/budget-templates"
import {
  budgetTemplateSchema,
  type BudgetTemplateFormValues,
} from "@/app/actions/budget-templates/schema"
import type { Category } from "@/app/actions/categories/types"
import { FormSection } from "@/components/display/form/form-section"
import { useI18n } from "@/components/i18n/i18n-provider"
import { NumericField } from "@/components/inputs/rhf/numeric-field"
import { SelectField } from "@/components/inputs/rhf/select-field"
import { useUserPreferences } from "@/components/preferences/user-preferences-provider"
import { Button } from "@/components/ui/button"
import { Form } from "@/components/ui/form"
import { handleAuthError } from "@/utils/helpers/handle-auth-error"
import { parseApiError } from "@/utils/helpers/parse-api-error"
import { PREFERRED_CURRENCY_LABEL } from "@/utils/user-preferences"

type Props = Readonly<{
  categories: Category[]
  template: BudgetTemplate | null
}>

const BACK_HREF = "/dashboard/monthly-periods"

export function BudgetTemplateForm({ categories, template }: Props) {
  const { t } = useI18n()
  const router = useRouter()
  const { preferredCurrency } = useUserPreferences()
  const [isSubmitting, setIsSubmitting] = useState(false)
  const activeIds = new Set(categories.map((category) => category.id))
  // Las líneas con la categoría inactiva no se aplican: se avisan y salen al guardar.
  const inactive = (template?.items ?? []).filter(
    (item) => !activeIds.has(item.category.id)
  )
  const form = useForm<BudgetTemplateFormValues>({
    resolver: zodResolver(budgetTemplateSchema),
    defaultValues: {
      initialSaving:
        template?.initialSavingCents == null
          ? undefined
          : template.initialSavingCents / 100,
      items: (template?.items ?? [])
        .filter((item) => activeIds.has(item.category.id))
        .map((item) => ({
          categoryId: item.category.id,
          amount: item.budgetedCents / 100,
        })),
    },
  })
  const items = useFieldArray({ control: form.control, name: "items" })
  const listError =
    form.formState.errors.items?.root?.message ??
    form.formState.errors.items?.message
  const options = categories.map((category) => ({
    label: category.name,
    value: category.id,
  }))

  const onSubmit = async (values: BudgetTemplateFormValues) => {
    setIsSubmitting(true)
    const result = await saveBudgetTemplate(values)
    setIsSubmitting(false)
    if (result.status === "error") {
      if (handleAuthError(result.errors[0], router)) return
      const error = parseApiError(
        result.errors[0] || t("monthlyPeriods.template.errorSave")
      )
      toast.error(error.title, { description: error.description })
      return
    }
    toast.success(t("monthlyPeriods.template.toast.saved"))
    router.push(BACK_HREF)
    router.refresh()
  }

  return (
    <Form {...form}>
      <form className="grid space-y-8" onSubmit={form.handleSubmit(onSubmit)}>
        {!template && (
          <p className="rounded-xl border bg-card px-4 py-3 text-sm text-muted-foreground">
            {t("monthlyPeriods.template.empty")}
          </p>
        )}
        {inactive.length > 0 && (
          <p className="rounded-md border border-warning/20 bg-warning-soft px-4 py-3 text-sm text-warning">
            {t("monthlyPeriods.template.inactive", {
              names: inactive.map((item) => item.category.name).join(", "),
            })}
          </p>
        )}

        <FormSection
          title={t("monthlyPeriods.template.sectionTitle")}
          description={t("monthlyPeriods.template.sectionDesc")}
        >
          <NumericField
            control={form.control}
            name="initialSaving"
            decimalScale={2}
            label={t("monthlyPeriods.template.initialSaving.label")}
            description={t("monthlyPeriods.template.initialSaving.desc", {
              currency: PREFERRED_CURRENCY_LABEL[preferredCurrency],
            })}
            placeholder="0.00"
          />
          {items.fields.map((field, index) => (
            <div
              key={field.id}
              className="grid items-start gap-3 sm:grid-cols-[1fr_12rem_auto]"
            >
              <SelectField
                control={form.control}
                name={`items.${index}.categoryId`}
                label={t("monthlyPeriods.budgets.form.category.label")}
                options={options}
                placeholder={t(
                  "monthlyPeriods.budgets.form.category.placeholder"
                )}
              />
              <NumericField
                control={form.control}
                name={`items.${index}.amount`}
                decimalScale={2}
                label={t("monthlyPeriods.budgets.form.budgeted.label")}
                placeholder="0.00"
              />
              <Button
                type="button"
                variant="ghost"
                size="icon"
                className="sm:mt-8"
                aria-label={t("monthlyPeriods.template.removeItem")}
                onClick={() => items.remove(index)}
              >
                <X className="h-4 w-4" />
              </Button>
            </div>
          ))}
          <div>
            <Button
              type="button"
              variant="outline"
              onClick={() =>
                items.append({
                  categoryId: "",
                  amount: undefined as never,
                })
              }
            >
              <Plus className="mr-2 h-4 w-4" />
              {t("monthlyPeriods.template.addItem")}
            </Button>
            {/* Errores de la lista entera: vacía o con categorías repetidas. */}
            {listError && (
              <p
                role="alert"
                className="mt-2 text-sm font-medium text-destructive"
              >
                {listError}
              </p>
            )}
          </div>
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
            <Link href={BACK_HREF}>{t("common.cancel")}</Link>
          </Button>
        </div>
      </form>
    </Form>
  )
}

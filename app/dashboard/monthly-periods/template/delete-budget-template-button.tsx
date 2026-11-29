"use client"

import { Trash2 } from "lucide-react"
import { useRouter } from "next/navigation"
import { toast } from "sonner"
import { removeBudgetTemplate } from "@/app/actions/budget-templates"
import { useI18n } from "@/components/i18n/i18n-provider"
import { Button } from "@/components/ui/button"
import { useConfirmationDialogStore } from "@/stores/confirmation-dialog-store"
import { handleAuthError } from "@/utils/helpers/handle-auth-error"
import { parseApiError } from "@/utils/helpers/parse-api-error"

export function DeleteBudgetTemplateButton() {
  const { t } = useI18n()
  const router = useRouter()
  const { confirmationDialog } = useConfirmationDialogStore()

  const onDelete = async () => {
    const result = await removeBudgetTemplate()
    if (result.status === "error") {
      if (handleAuthError(result.errors[0], router)) return
      const error = parseApiError(
        result.errors[0] || t("monthlyPeriods.template.errorDelete")
      )
      toast.error(error.title, { description: error.description })
      return
    }
    toast.success(t("monthlyPeriods.template.toast.deleted"))
    router.push("/dashboard/monthly-periods")
    router.refresh()
  }

  return (
    <Button
      variant="destructive"
      onClick={() =>
        confirmationDialog({
          title: t("monthlyPeriods.template.confirmDelete.title"),
          description: t("monthlyPeriods.template.confirmDelete.description"),
          onConfirm: onDelete,
          actions: {
            confirm: t("monthlyPeriods.template.confirmDelete.confirm"),
            cancel: t("common.cancel"),
          },
        })
      }
    >
      <Trash2 className="mr-2 h-4 w-4" />
      {t("monthlyPeriods.template.delete")}
    </Button>
  )
}

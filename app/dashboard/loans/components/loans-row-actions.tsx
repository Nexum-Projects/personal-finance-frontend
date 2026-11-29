"use client"

import { useRouter } from "next/navigation"
import { toast } from "sonner"
import { removeLoan, type Loan } from "@/app/actions/loans"
import { DataTableRowActions } from "@/components/dashboard/data-table-row-actions"
import { useConfirmationDialogStore } from "@/stores/confirmation-dialog-store"
import { useI18n } from "@/components/i18n/i18n-provider"
import { notifyActionError } from "./notify-action-error"

type Props = Readonly<{ loan: Loan }>

export function LoansRowActions({ loan }: Props) {
  const router = useRouter()
  const { confirmationDialog } = useConfirmationDialogStore()
  const { t } = useI18n()

  const onRemove = async () => {
    const result = await removeLoan(loan.id)
    if (result.status === "error") {
      notifyActionError(result.errors[0], t("loans.errorDelete"), router)
      return
    }
    toast.success(t("loans.toast.deleted"))
    router.refresh()
  }

  const handleRemove = () =>
    confirmationDialog({
      title: t("loans.confirmDelete.title"),
      description: t("loans.confirmDelete.description", {
        name: loan.personName,
      }),
      onConfirm: onRemove,
      actions: {
        confirm: t("loans.confirmDelete.confirm"),
        cancel: t("loans.confirmDelete.cancel"),
      },
    })

  return (
    <DataTableRowActions>
      <DataTableRowActions.Item
        href={`/dashboard/loans/${loan.id}`}
        type="link"
      >
        {t("loans.actions.view")}
      </DataTableRowActions.Item>
      <DataTableRowActions.Item
        href={`/dashboard/loans/${loan.id}/edit`}
        type="link"
      >
        {t("loans.actions.edit")}
      </DataTableRowActions.Item>
      <DataTableRowActions.Separator />
      <DataTableRowActions.Item
        type="button"
        variant="destructive"
        onClick={handleRemove}
      >
        {t("loans.actions.delete")}
      </DataTableRowActions.Item>
    </DataTableRowActions>
  )
}

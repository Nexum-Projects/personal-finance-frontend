"use client"

import Link from "next/link"
import { Edit, Trash2 } from "lucide-react"
import { useRouter } from "next/navigation"
import { toast } from "sonner"
import { removeLoan, type Loan } from "@/app/actions/loans"
import { useI18n } from "@/components/i18n/i18n-provider"
import { Button } from "@/components/ui/button"
import { useConfirmationDialogStore } from "@/stores/confirmation-dialog-store"
import { notifyActionError } from "./notify-action-error"

export function DetailLoanActions({ loan }: Readonly<{ loan: Loan }>) {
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
    router.push("/dashboard/loans")
    router.refresh()
  }

  return (
    <div className="flex gap-2">
      <Button asChild variant="outline">
        <Link href={`/dashboard/loans/${loan.id}/edit`}>
          <Edit className="mr-2 h-4 w-4" />
          {t("loans.actions.edit")}
        </Link>
      </Button>
      <Button
        variant="destructive"
        onClick={() =>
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
        }
      >
        <Trash2 className="mr-2 h-4 w-4" />
        {t("loans.actions.delete")}
      </Button>
    </div>
  )
}

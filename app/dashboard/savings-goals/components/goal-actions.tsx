"use client"

import { useRouter } from "next/navigation"
import { toast } from "sonner"
import {
  achieveSavingsGoal,
  cancelSavingsGoal,
  removeSavingsGoal,
  type SavingsGoal,
} from "@/app/actions/savings-goals"
import type { ActionResponse } from "@/app/actions/types"
import { DataTableRowActions } from "@/components/dashboard/data-table-row-actions"
import { useI18n } from "@/components/i18n/i18n-provider"
import { useConfirmationDialogStore } from "@/stores/confirmation-dialog-store"
import { handleAuthError } from "@/utils/helpers/handle-auth-error"
import { parseApiError } from "@/utils/helpers/parse-api-error"
import type { I18nKey } from "@/utils/i18n/messages"

type Action = {
  label: I18nKey
  confirm: I18nKey
  success: I18nKey
  run: (id: string) => ActionResponse<unknown>
  destructive?: boolean
}

const ACHIEVE: Action = {
  label: "savingsGoals.actions.achieve",
  confirm: "savingsGoals.confirm.achieve",
  success: "savingsGoals.toast.achieved",
  run: achieveSavingsGoal,
}
const CANCEL: Action = {
  label: "savingsGoals.actions.cancel",
  confirm: "savingsGoals.confirm.cancel",
  success: "savingsGoals.toast.cancelled",
  run: cancelSavingsGoal,
}
const DELETE: Action = {
  label: "savingsGoals.actions.delete",
  confirm: "savingsGoals.confirm.delete",
  success: "savingsGoals.toast.deleted",
  run: removeSavingsGoal,
  destructive: true,
}

export function GoalActions({ goal }: Readonly<{ goal: SavingsGoal }>) {
  const router = useRouter()
  const { t } = useI18n()
  const { confirmationDialog } = useConfirmationDialogStore()

  const trigger = (action: Action) =>
    confirmationDialog({
      title: t(action.label),
      description: t(action.confirm, { name: goal.name }),
      actions: {
        confirm: t("savingsGoals.confirm.confirm"),
        cancel: t("savingsGoals.confirm.back"),
      },
      onConfirm: async () => {
        const result = await action.run(goal.id)
        if (result.status === "error") {
          if (handleAuthError(result.errors[0], router)) return
          const error = parseApiError(
            result.errors[0] || t("savingsGoals.errorAction")
          )
          toast.error(error.title, { description: error.description })
          return
        }
        toast.success(t(action.success))
        router.refresh()
      },
    })

  const active = goal.status === "ACTIVE"
  return (
    <DataTableRowActions>
      {active && (
        <DataTableRowActions.Item
          type="link"
          href={`/dashboard/savings-goals/${goal.id}/edit`}
        >
          {t("savingsGoals.actions.edit")}
        </DataTableRowActions.Item>
      )}
      {active &&
        [ACHIEVE, CANCEL].map((action) => (
          <DataTableRowActions.Item
            key={action.label}
            type="button"
            onClick={() => trigger(action)}
          >
            {t(action.label)}
          </DataTableRowActions.Item>
        ))}
      {active && <DataTableRowActions.Separator />}
      <DataTableRowActions.Item
        type="button"
        variant="destructive"
        onClick={() => trigger(DELETE)}
      >
        {t(DELETE.label)}
      </DataTableRowActions.Item>
    </DataTableRowActions>
  )
}

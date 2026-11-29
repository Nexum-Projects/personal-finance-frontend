"use server"

import { revalidatePath } from "next/cache"
import { actionError } from "@/app/actions/helpers/action-error"
import baseAxios from "../baseAxios"
import { ActionResponse } from "../types"
import { budgetTemplatePayload, type BudgetTemplateFormValues } from "./schema"
import type { BudgetTemplate } from "./types"

type Detail = { data: { data: BudgetTemplate } }

async function save(
  request: () => Promise<Detail>
): ActionResponse<BudgetTemplate> {
  try {
    const response = await request()
    revalidatePath("/dashboard/monthly-periods/template")
    return { status: "success", data: response.data.data }
  } catch (error) {
    return actionError(error, { redirectOnAuthError: true })
  }
}

export async function saveBudgetTemplate(
  input: BudgetTemplateFormValues
): ActionResponse<BudgetTemplate> {
  return save(() =>
    baseAxios.put("/budget-template", budgetTemplatePayload(input))
  )
}

export async function saveBudgetTemplateFromPeriod(
  monthlyPeriodId: string
): ActionResponse<BudgetTemplate> {
  return save(() =>
    baseAxios.post(`/budget-template/from-period/${monthlyPeriodId}`)
  )
}

export async function removeBudgetTemplate(): ActionResponse<void> {
  try {
    await baseAxios.delete("/budget-template")
    revalidatePath("/dashboard/monthly-periods/template")
    return { status: "success", data: undefined }
  } catch (error) {
    return actionError(error, { redirectOnAuthError: true })
  }
}

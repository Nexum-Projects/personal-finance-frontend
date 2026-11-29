"use server"

import { actionError } from "@/app/actions/helpers/action-error"
import { revalidatePath } from "next/cache"
import baseAxios from "../baseAxios"
import { ActionResponse } from "../types"
import { savingsGoalPayload, type SavingsGoalFormValues } from "./schema"
import type { SavingsGoal } from "./types"

async function run<T>(request: () => Promise<T>): ActionResponse<T> {
  try {
    const data = await request()
    revalidatePath("/dashboard/savings-goals")
    revalidatePath("/dashboard")
    return { status: "success", data }
  } catch (error) {
    return actionError(error, { redirectOnAuthError: true })
  }
}

const detail = async (request: Promise<{ data: { data: SavingsGoal } }>) =>
  (await request).data.data

export async function createSavingsGoal(
  input: SavingsGoalFormValues
): ActionResponse<SavingsGoal> {
  return run(() =>
    detail(baseAxios.post("/savings-goals", savingsGoalPayload(input)))
  )
}

export async function updateSavingsGoal(
  id: string,
  input: SavingsGoalFormValues
): ActionResponse<SavingsGoal> {
  return run(() =>
    detail(baseAxios.put(`/savings-goals/${id}`, savingsGoalPayload(input)))
  )
}

export async function achieveSavingsGoal(
  id: string
): ActionResponse<SavingsGoal> {
  return run(() => detail(baseAxios.post(`/savings-goals/${id}/achieve`)))
}

export async function cancelSavingsGoal(
  id: string
): ActionResponse<SavingsGoal> {
  return run(() => detail(baseAxios.post(`/savings-goals/${id}/cancel`)))
}

export async function removeSavingsGoal(id: string): ActionResponse<void> {
  return run(async () => {
    await baseAxios.delete(`/savings-goals/${id}`)
  })
}

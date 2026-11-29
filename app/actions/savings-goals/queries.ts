"use server"

import { actionError } from "@/app/actions/helpers/action-error"
import baseAxios from "../baseAxios"
import { ActionResponse } from "../types"
import type { SavingsGoal, SavingsGoalStatus } from "./types"

export async function findManySavingsGoals(
  status?: SavingsGoalStatus
): ActionResponse<SavingsGoal[]> {
  try {
    const response = await baseAxios.get<{ data: SavingsGoal[] }>(
      status ? `/savings-goals?status=${status}` : "/savings-goals"
    )
    return { status: "success", data: response.data.data }
  } catch (error) {
    return actionError(error, { redirectOnAuthError: true })
  }
}

export async function findSavingsGoal(id: string): ActionResponse<SavingsGoal> {
  try {
    const response = await baseAxios.get<{ data: SavingsGoal }>(
      `/savings-goals/${id}`
    )
    return { status: "success", data: response.data.data }
  } catch (error) {
    return actionError(error, { redirectOnAuthError: true })
  }
}

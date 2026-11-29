"use server"

import { isAxiosError } from "axios"
import { actionError } from "@/app/actions/helpers/action-error"
import baseAxios from "../baseAxios"
import { ActionResponse } from "../types"
import type { BudgetTemplate } from "./types"

/** `null` cuando el usuario todavía no tiene plantilla (404 del API). */
export async function findBudgetTemplate(): ActionResponse<BudgetTemplate | null> {
  try {
    const response = await baseAxios.get<{ data: BudgetTemplate }>(
      "/budget-template"
    )
    return { status: "success", data: response.data.data }
  } catch (error) {
    if (isAxiosError(error) && error.response?.status === 404) {
      return { status: "success", data: null }
    }
    return actionError(error, { redirectOnAuthError: true })
  }
}

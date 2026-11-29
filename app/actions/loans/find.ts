"use server"

import { actionError } from "@/app/actions/helpers/action-error"
import baseAxios from "../baseAxios"
import { ActionResponse } from "../types"
import type { Loan } from "./types"

export default async function findLoan(
  id: string
): Promise<ActionResponse<Loan>> {
  try {
    const response = await baseAxios.get<{ data: Loan }>(`/loans/${id}`)
    return { status: "success", data: response.data.data }
  } catch (error) {
    return actionError(error, { redirectOnAuthError: true })
  }
}

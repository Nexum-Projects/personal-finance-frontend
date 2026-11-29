"use server"

import { actionError } from "@/app/actions/helpers/action-error"
import baseAxios from "../baseAxios"
import { ActionResponse } from "../types"
import type { LoanPageResponse, LoanSearchParams } from "./types"

export default async function findManyLoans(
  params: LoanSearchParams = {}
): Promise<ActionResponse<LoanPageResponse>> {
  try {
    const queryParams = new URLSearchParams()
    for (const [key, value] of Object.entries(params)) {
      if (value !== undefined && value !== "") {
        queryParams.append(key, String(value))
      }
    }
    const query = queryParams.toString()
    const response = await baseAxios.get<LoanPageResponse>(
      query ? `/loans?${query}` : "/loans"
    )
    return { status: "success", data: response.data }
  } catch (error) {
    return actionError(error, { redirectOnAuthError: true })
  }
}

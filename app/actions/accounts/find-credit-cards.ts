"use server"

import { actionError } from "@/app/actions/helpers/action-error"
import baseAxios from "../baseAxios"
import { ActionResponse } from "../types"
import type { CreditCardSummary } from "./types"

export default async function findCreditCards(): Promise<
  ActionResponse<CreditCardSummary[]>
> {
  try {
    const response = await baseAxios.get<{ data: CreditCardSummary[] }>(
      "/accounts/credit-cards"
    )

    return {
      status: "success",
      data: response.data.data,
    }
  } catch (error) {
    return actionError(error)
  }
}

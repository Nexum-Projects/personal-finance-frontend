"use server"

import { actionError } from "@/app/actions/helpers/action-error"
import { revalidatePath } from "next/cache"
import baseAxios from "../baseAxios"
import { ActionResponse } from "../types"
import {
  loanPayload,
  loanPaymentPayload,
  type LoanFormValues,
  type LoanPaymentFormValues,
} from "./schema"
import type { Loan } from "./types"

/** Saldos de cuentas e Inicio cambian con cada préstamo o abono. */
function revalidateLoan(loanId?: string) {
  revalidatePath("/dashboard/loans")
  if (loanId) revalidatePath(`/dashboard/loans/${loanId}`)
  revalidatePath("/dashboard/accounts")
  revalidatePath("/dashboard")
}

async function run<T>(
  request: () => Promise<T>,
  loanId?: string
): Promise<ActionResponse<T>> {
  try {
    const data = await request()
    revalidateLoan(loanId)
    return { status: "success", data }
  } catch (error) {
    return actionError(error, { redirectOnAuthError: true })
  }
}

export async function createLoan(
  input: LoanFormValues
): Promise<ActionResponse<Loan>> {
  return run(async () => {
    const response = await baseAxios.post<{ data: Loan }>("/loans", {
      ...loanPayload(input),
      direction: input.direction,
    })
    return response.data.data
  })
}

export async function updateLoan(
  loanId: string,
  input: LoanFormValues
): Promise<ActionResponse<Loan>> {
  return run(async () => {
    const response = await baseAxios.put<{ data: Loan }>(
      `/loans/${loanId}`,
      loanPayload(input)
    )
    return response.data.data
  }, loanId)
}

export async function removeLoan(
  loanId: string
): Promise<ActionResponse<void>> {
  return run(async () => {
    await baseAxios.delete(`/loans/${loanId}`)
  }, loanId)
}

export async function createLoanPayment(
  loanId: string,
  input: LoanPaymentFormValues
): Promise<ActionResponse<Loan>> {
  return run(async () => {
    const response = await baseAxios.post<{ data: Loan }>(
      `/loans/${loanId}/payments`,
      loanPaymentPayload(input)
    )
    return response.data.data
  }, loanId)
}

export async function updateLoanPayment(
  loanId: string,
  paymentId: string,
  input: LoanPaymentFormValues
): Promise<ActionResponse<Loan>> {
  return run(async () => {
    const response = await baseAxios.put<{ data: Loan }>(
      `/loans/${loanId}/payments/${paymentId}`,
      loanPaymentPayload(input)
    )
    return response.data.data
  }, loanId)
}

export async function removeLoanPayment(
  loanId: string,
  paymentId: string
): Promise<ActionResponse<void>> {
  return run(async () => {
    await baseAxios.delete(`/loans/${loanId}/payments/${paymentId}`)
  }, loanId)
}

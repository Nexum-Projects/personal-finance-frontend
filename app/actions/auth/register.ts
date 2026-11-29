"use server"

import { cookies } from "next/headers"
import { actionError } from "@/app/actions/helpers/action-error"
import { parseSessionTokens, sessionCookies } from "@/utils/session"

import baseAxios from "../baseAxios"
import type { ActionResponse } from "../types"
import { registerSchema, type RegisterFormValues } from "./register-schema"

export default async function registerUser(
  formValues: RegisterFormValues
): ActionResponse<{ ok: true }> {
  try {
    const payload = registerSchema.parse(formValues)

    // IMPORTANTE: no enviamos role (en backend es USER por defecto)
    const response = await baseAxios.post("/auth/register", {
      invitationToken: payload.invitationToken,
      username: payload.username,
      email: payload.email,
      password: payload.password,
      preferredCurrency: payload.preferredCurrency,
      preferredLanguage: payload.preferredLanguage,
      timeZone: payload.timeZone,
    })

    // The invitation proves the email, so the new account signs in right away.
    const tokens = parseSessionTokens(response.data)
    const cookieStore = await cookies()
    for (const cookie of sessionCookies(tokens)) cookieStore.set(cookie)

    return {
      status: "success",
      data: { ok: true },
    }
  } catch (error) {
    return actionError(error)
  }
}

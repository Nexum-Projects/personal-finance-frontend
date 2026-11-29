"use server"

import { cookies } from "next/headers"
import { isAxiosError } from "axios"

import baseAxios from "../baseAxios"
import { ActionResponse } from "../types"
import { parseSessionApiError } from "@/app/actions/helpers/parse-session-api-error"
import { parseSessionTokens, sessionCookies } from "@/utils/session"

type Props = {
  usernameOrEmail: string
  password: string
}

export default async function login({
  usernameOrEmail,
  password,
}: Props): ActionResponse<null> {
  try {
    const response = await baseAxios.post("/auth/login", {
      usernameOrEmail,
      password,
    })
    const tokens = parseSessionTokens(response.data)

    const cookieStore = await cookies()
    for (const cookie of sessionCookies(tokens)) cookieStore.set(cookie)
    return { status: "success", data: null }
  } catch (error) {
    if (isAxiosError(error) && error.response) {
      const responseData = error.response.data
      const humanizedError = await parseSessionApiError(responseData)
      const responseCode =
        responseData &&
        typeof responseData === "object" &&
        "code" in responseData
          ? String((responseData as { code?: unknown }).code ?? "")
          : undefined

      return {
        status: "error",
        errors: [
          {
            title: humanizedError.title,
            message: humanizedError.description,
            code: responseCode || undefined,
            statusCode: error.response.status,
          },
        ],
      }
    }

    const humanizedError = await parseSessionApiError(error)
    return {
      status: "error",
      errors: [
        {
          title: humanizedError.title,
          message: humanizedError.description,
        },
      ],
    }
  }
}

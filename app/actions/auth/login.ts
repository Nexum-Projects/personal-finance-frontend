"use server"

import { cookies } from "next/headers"
import { isAxiosError } from "axios"
import { decodeJwt } from "jose"
import { z } from "zod"

import baseAxios from "../baseAxios"
import { ActionResponse } from "../types"
import { parseSessionApiError } from "@/app/actions/helpers/parse-session-api-error"

type Props = {
  usernameOrEmail: string
  password: string
}

const PageDetailResponseSchema = z.object({
  data: z.object({ accessToken: z.string() }),
})

export default async function login({
  usernameOrEmail,
  password,
}: Props): ActionResponse<null> {
  try {
    const response = await baseAxios.post<
      z.infer<typeof PageDetailResponseSchema>
    >("/auth/login", {
      usernameOrEmail,
      password,
    })

    const {
      data: { accessToken },
    } = PageDetailResponseSchema.parse(response.data)
    const { exp } = decodeJwt(accessToken)
    if (
      typeof exp !== "number" ||
      !Number.isFinite(exp) ||
      exp * 1000 <= Date.now()
    ) {
      throw new Error("Invalid access token expiration")
    }

    const cookieStore = await cookies()
    cookieStore.set("session", accessToken, {
      expires: new Date(exp * 1000),
      httpOnly: true,
      path: "/",
      sameSite: "lax",
      secure: process.env.NODE_ENV === "production",
    })
    cookieStore.delete("refreshToken")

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

import { decodeJwt } from "jose"
import { z } from "zod"
import { env } from "@/utils/env"

export const SESSION_COOKIE = "session"
export const REFRESH_COOKIE = "refreshToken"

/** Renew a little before expiry so a request does not reach the API with a token that just expired. */
const RENEW_MARGIN_MS = 30_000

const TokensSchema = z.object({
  data: z.object({ accessToken: z.string(), refreshToken: z.string() }),
})
export type SessionTokens = z.infer<typeof TokensSchema>["data"]

export function parseSessionTokens(body: unknown): SessionTokens {
  return TokensSchema.parse(body).data
}

export function tokenExpiry(token: string | undefined): Date | null {
  if (!token) return null
  try {
    const { exp } = decodeJwt(token)
    return typeof exp === "number" && Number.isFinite(exp)
      ? new Date(exp * 1000)
      : null
  } catch {
    return null
  }
}

export function isUsable(token: string | undefined, marginMs = 0): boolean {
  const expiry = tokenExpiry(token)
  return !!expiry && expiry.getTime() - marginMs > Date.now()
}

export function needsRenewal(session: string | undefined): boolean {
  return !isUsable(session, RENEW_MARGIN_MS)
}

/** httpOnly cookies that expire with their token. Throws if a token is already expired. */
export function sessionCookies(tokens: SessionTokens) {
  return [
    [SESSION_COOKIE, tokens.accessToken],
    [REFRESH_COOKIE, tokens.refreshToken],
  ].map(([name, value]) => {
    const expires = tokenExpiry(value)
    if (!expires || expires.getTime() <= Date.now()) {
      throw new Error(`Invalid ${name} expiration`)
    }
    return {
      name,
      value,
      expires,
      httpOnly: true,
      path: "/",
      sameSite: "lax" as const,
      secure: process.env.NODE_ENV === "production",
    }
  })
}

export async function refreshSession(
  refreshToken: string
): Promise<SessionTokens | null> {
  try {
    const response = await fetch(`${env.NEXT_PUBLIC_API_URL}/auth/refresh`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ refreshToken }),
      cache: "no-store",
    })
    if (!response.ok) return null
    return parseSessionTokens(await response.json())
  } catch {
    return null
  }
}

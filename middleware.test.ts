// @vitest-environment node
import { NextRequest } from "next/server"
import { afterEach, describe, expect, it, vi } from "vitest"
import { middleware } from "./middleware"
import { sessionCookies, tokenExpiry } from "./utils/session"

function jwt(secondsFromNow: number) {
  const part = (value: object) =>
    Buffer.from(JSON.stringify(value)).toString("base64url")
  return `${part({ alg: "HS256" })}.${part({ exp: Math.floor(Date.now() / 1000) + secondsFromNow })}.sig`
}

function request(path: string, cookies: Record<string, string>) {
  const req = new NextRequest(new URL(path, "http://localhost:3000"))
  for (const [name, value] of Object.entries(cookies))
    req.cookies.set(name, value)
  return req
}

const fetchMock = vi.fn()
vi.stubGlobal("fetch", fetchMock)
afterEach(() => fetchMock.mockReset())

describe("session middleware", () => {
  it("renews an expired session with the refresh token and keeps the request", async () => {
    const tokens = { accessToken: jwt(900), refreshToken: jwt(604800) }
    fetchMock.mockResolvedValue(
      new Response(JSON.stringify({ data: tokens }), { status: 200 })
    )

    const response = await middleware(
      request("/dashboard", { session: jwt(-10), refreshToken: jwt(3600) })
    )

    expect(fetchMock).toHaveBeenCalledWith(
      expect.stringMatching(/\/auth\/refresh$/),
      expect.objectContaining({ method: "POST" })
    )
    expect(response.headers.get("location")).toBeNull()
    expect(response.cookies.get("session")?.value).toBe(tokens.accessToken)
    expect(response.cookies.get("refreshToken")?.httpOnly).toBe(true)
  })

  it("clears cookies and goes to login when the refresh is rejected", async () => {
    fetchMock.mockResolvedValue(new Response("{}", { status: 401 }))

    const response = await middleware(
      request("/dashboard/accounts", {
        session: jwt(-10),
        refreshToken: jwt(3600),
      })
    )

    expect(new URL(response.headers.get("location")!).pathname).toBe("/login")
    expect(response.cookies.get("session")?.value).toBe("")
    expect(response.cookies.get("refreshToken")?.value).toBe("")
  })

  it("does not call the API while the session is still valid", async () => {
    const response = await middleware(
      request("/dashboard", { session: jwt(900), refreshToken: jwt(3600) })
    )

    expect(fetchMock).not.toHaveBeenCalled()
    expect(response.headers.get("location")).toBeNull()
  })

  it("redirects to login without cookies", async () => {
    const response = await middleware(request("/dashboard", {}))
    expect(new URL(response.headers.get("location")!).pathname).toBe("/login")
  })
})

describe("session cookies", () => {
  it("expire with their token and reject expired tokens", () => {
    const accessToken = jwt(900)
    const [session] = sessionCookies({ accessToken, refreshToken: jwt(60) })
    expect(session.expires).toEqual(tokenExpiry(accessToken))
    expect(session.httpOnly).toBe(true)
    expect(() =>
      sessionCookies({ accessToken, refreshToken: jwt(-1) })
    ).toThrow("Invalid refreshToken expiration")
    expect(tokenExpiry("not-a-jwt")).toBeNull()
  })
})

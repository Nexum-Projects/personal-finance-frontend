import type { ReactElement } from "react"
import { afterEach, describe, expect, it, vi } from "vitest"
import { cleanup, fireEvent, screen, waitFor } from "@testing-library/react"
import { previewInvitation } from "@/app/actions/invitations"
import { registerUser } from "@/app/actions/auth"
import { es, renderWithProviders } from "@/test/table-test-utils"
import RegisterPage from "./page"

const push = vi.fn()
vi.mock("@/app/actions/auth/getSession", () => ({ default: async () => null }))
vi.mock("next/navigation", () => ({
  useRouter: () => ({ push, refresh: vi.fn() }),
}))
vi.mock("@/app/actions/invitations", () => ({ previewInvitation: vi.fn() }))
vi.mock("@/app/actions/auth", () => ({ registerUser: vi.fn() }))

const renderPage = async (token?: string) =>
  renderWithProviders(
    (await RegisterPage({
      searchParams: Promise.resolve(token ? { token } : {}),
    })) as ReactElement
  )

afterEach(() => {
  cleanup()
  vi.clearAllMocks()
})

describe("RegisterPage", () => {
  it("shows no form without an invitation link", async () => {
    await renderPage()

    expect(screen.getByText(es("auth.invitation.missing.title"))).toBeTruthy()
    expect(screen.queryByRole("button", { name: /crear cuenta/i })).toBeNull()
    expect(previewInvitation).not.toHaveBeenCalled()
  })

  it("explains that a used, revoked or expired link no longer works", async () => {
    vi.mocked(previewInvitation).mockResolvedValue({
      status: "error",
      errors: [{ title: "x", message: "y" }],
    })

    await renderPage("old")

    expect(screen.getByText(es("auth.invitation.invalid.title"))).toBeTruthy()
    expect(screen.queryByRole("textbox")).toBeNull()
  })

  it("registers with the invited email fixed and enters the dashboard", async () => {
    vi.mocked(previewInvitation).mockResolvedValue({
      status: "success",
      data: { email: "nueva@test.com", expiresAt: "2026-12-02T00:00:00Z" },
    })
    vi.mocked(registerUser).mockResolvedValue({
      status: "success",
      data: { ok: true },
    })

    await renderPage("tok-1")

    const email = screen.getByLabelText(
      "Correo electrónico"
    ) as HTMLInputElement
    expect(email.value).toBe("nueva@test.com")
    expect(email.readOnly).toBe(true)

    fireEvent.change(screen.getByLabelText("Nombre de usuario"), {
      target: { value: "nueva" },
    })
    fireEvent.change(screen.getByPlaceholderText("Mínimo 8 caracteres"), {
      target: { value: "secret123" },
    })
    fireEvent.change(screen.getByPlaceholderText("Repite tu contraseña"), {
      target: { value: "secret123" },
    })
    fireEvent.click(screen.getByRole("button", { name: /crear cuenta/i }))

    await waitFor(() => expect(push).toHaveBeenCalledWith("/dashboard"))
    expect(registerUser).toHaveBeenCalledWith(
      expect.objectContaining({
        invitationToken: "tok-1",
        email: "nueva@test.com",
        username: "nueva",
      })
    )
  })
})

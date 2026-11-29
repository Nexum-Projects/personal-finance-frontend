import { afterEach, describe, expect, it, vi } from "vitest"
import { cleanup, fireEvent, screen, waitFor } from "@testing-library/react"
import {
  createInvitation,
  revokeInvitation,
  type Invitation,
} from "@/app/actions/invitations"
import { es, renderWithProviders } from "@/test/table-test-utils"
import { InvitationsManager } from "./invitations-manager"

const refresh = vi.fn()
vi.mock("next/navigation", () => ({ useRouter: () => ({ refresh }) }))
vi.mock("@/app/actions/invitations", () => ({
  createInvitation: vi.fn(),
  revokeInvitation: vi.fn(),
}))
vi.mock("sonner", () => ({ toast: { success: vi.fn(), error: vi.fn() } }))

function invitation(
  id: string,
  status: Invitation["status"],
  email = `${id}@test.com`
): Invitation {
  return {
    id,
    email,
    status,
    createdAt: "2026-11-29T19:20:00Z",
    expiresAt: "2026-12-02T19:20:00Z",
    usedAt: status === "USED" ? "2026-11-30T00:00:00Z" : null,
    revokedAt: status === "REVOKED" ? "2026-11-30T00:00:00Z" : null,
  }
}

afterEach(() => {
  cleanup()
  vi.clearAllMocks()
})

describe("InvitationsManager", () => {
  it("shows each status and offers revoke only for pending ones", () => {
    renderWithProviders(
      <InvitationsManager
        invitations={[
          invitation("a", "PENDING"),
          invitation("b", "USED"),
          invitation("c", "REVOKED"),
          invitation("d", "EXPIRED"),
        ]}
      />
    )

    for (const status of ["PENDING", "USED", "REVOKED", "EXPIRED"] as const) {
      expect(
        screen.getByText(es(`admin.invitations.status.${status}`))
      ).toBeTruthy()
    }
    expect(
      screen.getAllByRole("button", { name: es("admin.invitations.revoke") })
    ).toHaveLength(1)
  })

  it("shows an empty state", () => {
    renderWithProviders(<InvitationsManager invitations={[]} />)
    expect(screen.getByText(es("admin.invitations.table.empty"))).toBeTruthy()
  })

  it("creates a link, shows it once and copies it", async () => {
    const writeText = vi.fn().mockResolvedValue(undefined)
    Object.assign(navigator, { clipboard: { writeText } })
    vi.mocked(createInvitation).mockResolvedValue({
      status: "success",
      data: {
        invitation: invitation("n", "PENDING"),
        invitationLink: "https://app.test/register?token=abc",
      },
    })
    renderWithProviders(<InvitationsManager invitations={[]} />)

    fireEvent.change(
      screen.getByLabelText(es("admin.invitations.create.email")),
      {
        target: { value: "n@test.com" },
      }
    )
    fireEvent.click(
      screen.getByRole("button", {
        name: es("admin.invitations.create.submit"),
      })
    )

    const link = (await screen.findByLabelText(
      es("admin.invitations.link.label")
    )) as HTMLInputElement
    expect(link.value).toBe("https://app.test/register?token=abc")
    expect(createInvitation).toHaveBeenCalledWith("n@test.com")
    expect(refresh).toHaveBeenCalled()

    fireEvent.click(
      screen.getByRole("button", { name: es("admin.invitations.link.copy") })
    )
    await screen.findByText(es("admin.invitations.link.copied"))
    expect(writeText).toHaveBeenCalledWith(
      "https://app.test/register?token=abc"
    )
  })

  it("does not show a link when creation fails", async () => {
    vi.mocked(createInvitation).mockResolvedValue({
      status: "error",
      errors: [{ title: "Correo ya existe", message: "x" }],
    })
    renderWithProviders(<InvitationsManager invitations={[]} />)

    fireEvent.change(
      screen.getByLabelText(es("admin.invitations.create.email")),
      {
        target: { value: "ya@test.com" },
      }
    )
    fireEvent.click(
      screen.getByRole("button", {
        name: es("admin.invitations.create.submit"),
      })
    )

    await waitFor(() => expect(createInvitation).toHaveBeenCalled())
    expect(
      screen.queryByLabelText(es("admin.invitations.link.label"))
    ).toBeNull()
  })

  it("revokes a pending invitation", async () => {
    vi.mocked(revokeInvitation).mockResolvedValue({
      status: "success",
      data: invitation("a", "REVOKED"),
    })
    renderWithProviders(
      <InvitationsManager invitations={[invitation("a", "PENDING")]} />
    )

    fireEvent.click(
      screen.getByRole("button", { name: es("admin.invitations.revoke") })
    )

    await waitFor(() => expect(revokeInvitation).toHaveBeenCalledWith("a"))
    expect(refresh).toHaveBeenCalled()
  })
})

import { cleanup, fireEvent, screen } from "@testing-library/react"
import { afterEach, describe, expect, it, vi } from "vitest"
import { es, renderWithProviders } from "@/test/table-test-utils"
import { MobileNav, quickCreateFor } from "./mobile-nav"

let pathname = "/dashboard"
vi.mock("next/navigation", () => ({ usePathname: () => pathname }))

afterEach(cleanup)

describe("quickCreateFor", () => {
  it.each([
    ["/dashboard", "/dashboard/transactions/expenses/new"],
    ["/dashboard/transactions", "/dashboard/transactions/expenses/new"],
    ["/dashboard/transactions/income", "/dashboard/transactions/income/new"],
    ["/dashboard/transfers", "/dashboard/transfers/new"],
    ["/dashboard/accounts/abc", "/dashboard/accounts/new"],
    ["/dashboard/categories", "/dashboard/categories/new"],
    ["/dashboard/cards", "/dashboard/accounts/new"],
    ["/dashboard/loans/abc", "/dashboard/loans/new"],
    ["/dashboard/savings-goals", "/dashboard/savings-goals/new"],
    ["/dashboard/monthly-periods", "/dashboard/monthly-periods/new"],
    ["/dashboard/docs", "/dashboard/transactions/expenses/new"],
  ])("en %s abre %s", (path, href) => {
    expect(quickCreateFor(path)?.href).toBe(href)
  })

  it("no ofrece alta dentro de un formulario", () => {
    expect(quickCreateFor("/dashboard/accounts/new")).toBeNull()
    expect(quickCreateFor("/dashboard/transfers/abc/edit")).toBeNull()
  })
})

describe("MobileNav", () => {
  it("marca la sección actual, abre el menú y ofrece el alta de la sección", () => {
    pathname = "/dashboard/accounts"
    const onMenuToggle = vi.fn()
    renderWithProviders(
      <MobileNav
        menuOpen={false}
        onMenuToggle={onMenuToggle}
        menuButtonRef={null}
      />
    )

    const current = screen.getByRole("link", { name: es("nav.accounts") })
    expect(current.getAttribute("aria-current")).toBe("page")
    expect(
      screen
        .getByRole("link", { name: es("nav.transactions") })
        .getAttribute("aria-current")
    ).toBeNull()
    expect(
      screen
        .getByRole("link", { name: es("accounts.new") })
        .getAttribute("href")
    ).toBe("/dashboard/accounts/new")

    fireEvent.click(screen.getByRole("button", { name: es("nav.menu") }))
    expect(onMenuToggle).toHaveBeenCalledOnce()
  })

  it("oculta el botón de alta en un formulario", () => {
    pathname = "/dashboard/accounts/new"
    renderWithProviders(
      <MobileNav menuOpen={false} onMenuToggle={vi.fn()} menuButtonRef={null} />
    )

    expect(screen.queryByRole("link", { name: es("accounts.new") })).toBeNull()
  })
})

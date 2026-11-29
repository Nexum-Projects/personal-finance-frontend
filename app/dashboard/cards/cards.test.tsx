import { afterEach, describe, expect, it, vi } from "vitest"
import { cleanup, render, screen, within } from "@testing-library/react"
import { findCreditCards, type CreditCardSummary } from "@/app/actions/accounts"
import { renderWithProviders, es } from "@/test/table-test-utils"
import { EN_MESSAGES } from "@/utils/i18n/messages"
import { formatAmount } from "@/utils/helpers/format-amount"
import { CreditCardsOverview } from "../components/credit-cards-overview"
import CardsPage from "./page"

vi.mock("@/app/actions/auth/getSession", () => ({
  default: async () => ({
    preferredLanguage: "EN",
    timeZone: "AMERICA_GUATEMALA",
    preferredCurrency: "GTQ",
  }),
}))
vi.mock("@/app/actions/accounts", () => ({ findCreditCards: vi.fn() }))

afterEach(cleanup)

const q = (cents: number) => formatAmount(cents, "GTQ")
const en = (key: keyof typeof EN_MESSAGES) => EN_MESSAGES[key]

function card(overrides: Partial<CreditCardSummary> = {}): CreditCardSummary {
  return {
    accountId: "c1",
    name: "Visa Test",
    balanceCents: -265000,
    debtCents: 265000,
    creditLimitCents: 1200000,
    availableCents: 935000,
    usagePercent: 22.08,
    statementDay: 25,
    paymentDueDay: 1,
    lastStatementDate: "2026-11-25",
    spentSinceStatementCents: 124045,
    statementBalanceCents: 141000,
    paymentDueCents: 141000,
    nextPaymentDate: "2026-12-01",
    daysUntilPayment: 3,
    ...overrides,
  }
}

const noDays = {
  statementDay: null,
  paymentDueDay: null,
  lastStatementDate: null,
  spentSinceStatementCents: null,
  statementBalanceCents: null,
  paymentDueCents: null,
  nextPaymentDate: null,
  daysUntilPayment: null,
}

const noLimit = {
  creditLimitCents: null,
  availableCents: null,
  usagePercent: null,
}

describe("CardsPage", () => {
  it("shows debt, limit, dates and the payment and transactions links", async () => {
    vi.mocked(findCreditCards).mockResolvedValue({
      status: "success",
      data: [card()],
    })
    render(await CardsPage())

    const panel = screen.getByRole("article", { name: "Visa Test" })
    const text = panel.textContent ?? ""
    expect(text).toContain(q(265000))
    expect(text).toContain(q(935000))
    expect(text).toContain(q(1200000))
    expect(text).toContain("22 %")
    expect(text).toContain("Day 25 of each month")
    expect(text).toContain("in 3 days")
    expect(text).toContain(q(124045))
    expect(text).toContain(q(141000))
    expect(
      within(panel)
        .getByRole("link", { name: en("cards.registerPayment") })
        .getAttribute("href")
    ).toBe("/dashboard/transfers/new?toAccountId=c1")
    expect(
      within(panel)
        .getByRole("link", { name: en("cards.movements") })
        .getAttribute("href")
    ).toBe("/dashboard/transactions?accountId=c1")
  })

  it("marks missing limit and days as not set", async () => {
    vi.mocked(findCreditCards).mockResolvedValue({
      status: "success",
      data: [card({ ...noDays, ...noLimit })],
    })
    render(await CardsPage())

    expect(screen.getAllByText(en("cards.noLimit"))).toHaveLength(2)
    expect(screen.getAllByText(en("cards.notSet"))).toHaveLength(4)
    expect(screen.queryByText(en("cards.usage"))).toBeNull()
  })

  it("links to the account form when there are no cards", async () => {
    vi.mocked(findCreditCards).mockResolvedValue({
      status: "success",
      data: [],
    })
    render(await CardsPage())

    expect(screen.getByText(en("cards.empty.title"))).toBeTruthy()
    for (const link of screen.getAllByRole("link", { name: en("cards.new") })) {
      expect(link.getAttribute("href")).toBe("/dashboard/accounts/new")
    }
  })

  it("shows the error when the API fails", async () => {
    vi.mocked(findCreditCards).mockResolvedValue({
      status: "error",
      errors: [{ message: "" }],
    } as never)
    render(await CardsPage())

    expect(screen.getByText(en("cards.errorLoad"))).toBeTruthy()
  })
})

describe("CreditCardsOverview", () => {
  it("renders nothing without cards", () => {
    const { container } = renderWithProviders(
      <CreditCardsOverview cards={[]} />
    )
    expect(container.textContent).toBe("")
  })

  it("lists pending payments by date and every card with its usage", () => {
    renderWithProviders(
      <CreditCardsOverview
        cards={[
          card({
            accountId: "c1",
            name: "Late",
            nextPaymentDate: "2026-12-12",
            daysUntilPayment: 14,
          }),
          card({
            accountId: "c2",
            name: "Soon",
            nextPaymentDate: "2026-11-29",
            daysUntilPayment: 0,
          }),
          card({
            accountId: "c3",
            name: "Paid",
            paymentDueCents: 0,
            debtCents: 0,
            daysUntilPayment: 1,
            nextPaymentDate: "2026-11-30",
          }),
          card({ accountId: "c4", name: "Open", ...noDays, ...noLimit }),
        ]}
      />
    )

    const upcoming = screen
      .getAllByRole("listitem")
      .filter((li) => li.textContent?.startsWith("Pago "))
      .map((li) => li.textContent)
    expect(upcoming).toEqual([
      expect.stringContaining("Pago Soon"),
      expect.stringContaining("Pago Late"),
    ])
    expect(upcoming[0]).toContain("hoy")
    expect(upcoming[1]).toContain("en 14 días")
    // 3 tarjetas con límite: 3 × 9,350.00
    expect(document.body.textContent).toContain(`Disponible ${q(2805000)}`)
    expect(screen.getByText(/Sin deuda/)).toBeTruthy()
    expect(screen.getAllByText(/22 % del límite/)).toHaveLength(2)
    expect(
      screen.getByRole("link", { name: es("cards.title") }).getAttribute("href")
    ).toBe("/dashboard/cards")
  })

  it("says there are no pending payments and hides the total without limits", () => {
    renderWithProviders(
      <CreditCardsOverview
        cards={[card({ ...noLimit, paymentDueCents: 0, daysUntilPayment: 1 })]}
      />
    )
    expect(screen.getByText(es("cards.upcoming.empty"))).toBeTruthy()
    expect(screen.queryByText(/Disponible/)).toBeNull()
  })
})

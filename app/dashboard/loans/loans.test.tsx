import { afterEach, beforeEach, describe, expect, it, vi } from "vitest"
import { cleanup, fireEvent, screen, within } from "@testing-library/react"
import { findLoan, findManyLoans, type Loan } from "@/app/actions/loans"
import { loanPayload } from "@/app/actions/loans/schema"
import {
  es,
  lastPushedParams,
  meta,
  renderWithProviders,
} from "@/test/table-test-utils"
import { formatAmount } from "@/utils/helpers/format-amount"
import { CreditCardsOverview } from "../components/credit-cards-overview"
import LoanDetailPage from "./[id]/page"
import { previewInterest, upcomingLoans } from "./components/loan-format"
import { LoansTable } from "./components/loans-table"
import LoansPage from "./page"

const push = vi.fn()
let searchParams = new URLSearchParams()

vi.mock("@/app/actions/auth/getSession", () => ({
  default: async () => ({
    preferredLanguage: "ES",
    timeZone: "AMERICA_GUATEMALA",
    preferredCurrency: "GTQ",
  }),
}))
vi.mock("next/navigation", () => ({
  useRouter: () => ({ push, refresh: vi.fn() }),
  useSearchParams: () => searchParams,
  notFound: () => {
    throw new Error("NEXT_NOT_FOUND")
  },
}))
vi.mock("@/app/actions/loans", () => ({
  findManyLoans: vi.fn(),
  findLoan: vi.fn(),
}))
vi.mock("@/app/actions/accounts", () => ({
  findManyAccounts: vi.fn(async () => ({
    status: "success",
    data: { data: [] },
  })),
}))
vi.mock("./components/loans-row-actions", () => ({
  LoansRowActions: () => null,
}))
vi.mock("./components/detail-loan-actions", () => ({
  DetailLoanActions: () => null,
}))
vi.mock("./components/loan-payments", () => ({
  LoanPayments: ({ loan }: { loan: Loan }) => (
    <p>abonos: {loan.payments?.length ?? 0}</p>
  ),
}))

const q = (cents: number) => formatAmount(cents, "GTQ")

function loan(overrides: Partial<Loan> = {}): Loan {
  return {
    id: "l1",
    personName: "Persona A",
    direction: "LENT",
    principalCents: 100000,
    loanDate: "2026-11-01",
    dueDate: null,
    note: null,
    account: null,
    interestModel: "NONE",
    interestRatePercent: null,
    interestRatePeriod: null,
    termMonths: null,
    paidCents: 40000,
    pendingCents: 60000,
    accruedInterestCents: 0,
    installmentCents: null,
    totalToPayCents: 100000,
    status: "OPEN",
    nextDueDate: null,
    createdAt: "2026-11-01T00:00:00Z",
    updatedAt: "2026-11-01T00:00:00Z",
    ...overrides,
  }
}

beforeEach(() => {
  push.mockClear()
  searchParams = new URLSearchParams()
})
afterEach(cleanup)

describe("loan-format", () => {
  it("previsualiza la cuota fija con los mismos números que el API", () => {
    expect(
      previewInterest({
        principalCents: 1000000,
        model: "FIXED_INSTALLMENT",
        ratePercent: 2,
        period: "MONTHLY",
        termMonths: 12,
      })
    ).toEqual({
      kind: "fixed",
      installmentCents: 94560,
      totalCents: 1134715,
      months: 12,
    })
  })

  it("previsualiza el interés sobre saldo con tasa anual", () => {
    expect(
      previewInterest({
        principalCents: 1000000,
        model: "ON_BALANCE",
        ratePercent: 24,
        period: "ANNUAL",
      })
    ).toEqual({ kind: "onBalance", firstMonthInterestCents: 20000 })
  })

  it("no previsualiza sin interés, sin tasa o sin plazo", () => {
    const base = { principalCents: 1000, period: "MONTHLY" as const }
    expect(
      previewInterest({ ...base, model: "NONE", ratePercent: 2 })
    ).toBeNull()
    expect(previewInterest({ ...base, model: "ON_BALANCE" })).toBeNull()
    expect(
      previewInterest({ ...base, model: "FIXED_INSTALLMENT", ratePercent: 2 })
    ).toBeNull()
  })

  it("ordena los préstamos próximos por fecha y omite saldados o sin fecha", () => {
    const result = upcomingLoans([
      loan({ id: "tarde", nextDueDate: "2026-12-20" }),
      loan({ id: "saldado", status: "PAID", nextDueDate: "2026-12-01" }),
      loan({ id: "sin-fecha" }),
      loan({ id: "pronto", nextDueDate: "2026-12-05" }),
    ])
    expect(result.map((l) => l.id)).toEqual(["pronto", "tarde"])
  })
})

describe("loanPayload", () => {
  it("convierte a centavos y descarta tasa y plazo cuando no aplican", () => {
    expect(
      loanPayload({
        personName: "Persona A",
        direction: "LENT",
        principal: 1234.5,
        loanDate: "2026-11-01",
        dueDate: "",
        note: " ",
        accountId: "",
        interestModel: "ON_BALANCE",
        interestRatePercent: 2,
        interestRatePeriod: "MONTHLY",
        termMonths: 12,
      })
    ).toEqual({
      personName: "Persona A",
      principalCents: 123450,
      loanDate: "2026-11-01",
      dueDate: null,
      note: null,
      accountId: null,
      interestModel: "ON_BALANCE",
      interestRatePercent: 2,
      interestRatePeriod: "MONTHLY",
      termMonths: null,
    })
  })
})

describe("LoansTable", () => {
  it("muestra pendiente, estado y cambia de pestaña", () => {
    renderWithProviders(
      <LoansTable
        loans={[
          loan(),
          loan({ id: "l2", personName: "Persona B", status: "OVERDUE" }),
        ]}
        meta={meta(1)}
        direction="LENT"
      />
    )
    const table = within(screen.getByRole("table"))
    expect(table.getByText("Persona A")).toBeTruthy()
    expect(screen.getByRole("table").textContent).toContain(q(60000))
    expect(table.getByText(es("loans.status.OVERDUE"))).toBeTruthy()
    expect(
      screen
        .getByRole("tab", { name: es("loans.direction.LENT") })
        .getAttribute("aria-selected")
    ).toBe("true")

    fireEvent.click(
      screen.getByRole("tab", { name: es("loans.direction.BORROWED") })
    )
    const params = lastPushedParams(push, "/dashboard/loans")
    expect(params.get("direction")).toBe("BORROWED")
    expect(params.get("page")).toBe("1")
  })

  it("muestra el estado vacío", () => {
    renderWithProviders(
      <LoansTable loans={[]} meta={meta(0)} direction="BORROWED" />
    )
    expect(screen.getByText(es("loans.table.empty"))).toBeTruthy()
  })
})

describe("páginas", () => {
  it("la lista pide la dirección y el estado de la URL", async () => {
    vi.mocked(findManyLoans).mockResolvedValue({
      status: "success",
      data: { data: [loan({ direction: "BORROWED" })], meta: meta(1) },
    })
    renderWithProviders(
      await LoansPage({
        searchParams: Promise.resolve({
          direction: "BORROWED",
          status: "PAID",
        }),
      })
    )
    expect(findManyLoans).toHaveBeenCalledWith(
      expect.objectContaining({
        direction: "BORROWED",
        status: "PAID",
        page: 1,
      })
    )
    expect(
      screen.getByRole("link", { name: es("loans.new") }).getAttribute("href")
    ).toBe("/dashboard/loans/new?direction=BORROWED")
  })

  it("el detalle muestra resumen y tabla de pagos de una cuota fija", async () => {
    vi.mocked(findLoan).mockResolvedValue({
      status: "success",
      data: loan({
        interestModel: "FIXED_INSTALLMENT",
        interestRatePercent: 2,
        interestRatePeriod: "MONTHLY",
        termMonths: 2,
        installmentCents: 51505,
        totalToPayCents: 103010,
        accruedInterestCents: 3010,
        payments: [],
        schedule: [
          {
            number: 1,
            dueDate: "2026-12-01",
            installmentCents: 51505,
            interestCents: 2000,
            principalCents: 49505,
            balanceCents: 50495,
          },
          {
            number: 2,
            dueDate: "2027-01-01",
            installmentCents: 51505,
            interestCents: 1010,
            principalCents: 50495,
            balanceCents: 0,
          },
        ],
      }),
    })
    renderWithProviders(
      await LoanDetailPage({ params: Promise.resolve({ id: "l1" }) })
    )

    expect(screen.getByText(es("loans.schedule.title"))).toBeTruthy()
    expect(document.body.textContent?.split(q(51505)).length).toBeGreaterThan(2)
    expect(document.body.textContent).toContain(q(103010))
    expect(screen.getByText("abonos: 0")).toBeTruthy()
  })

  it("el detalle devuelve 404 si el préstamo no existe", async () => {
    vi.mocked(findLoan).mockResolvedValue({
      status: "error",
      errors: [{ title: "Not found", message: "x" }],
    })
    await expect(
      LoanDetailPage({ params: Promise.resolve({ id: "x" }) })
    ).rejects.toThrow("NEXT_NOT_FOUND")
  })
})

describe("Próximos pagos del Inicio", () => {
  it("muestra préstamos aunque no haya tarjetas, con cobrar o pagar", () => {
    renderWithProviders(
      <CreditCardsOverview
        cards={[]}
        loans={[
          loan({ nextDueDate: "2099-01-10" }),
          loan({
            id: "l2",
            personName: "Persona B",
            direction: "BORROWED",
            nextDueDate: "2000-01-01",
            status: "OVERDUE",
            installmentCents: 20000,
          }),
        ]}
      />
    )
    const items = screen.getAllByRole("listitem").map((li) => li.textContent)
    expect(items[0]).toContain("Pagar a Persona B")
    expect(items[0]).toContain("vencido")
    expect(items[0]).toContain(q(20000))
    expect(items[1]).toContain("Cobrar a Persona A")
    expect(items[1]).toContain(q(60000))
    expect(screen.queryByText(es("cards.title"))).toBeNull()
  })

  it("no muestra nada sin tarjetas ni préstamos con fecha", () => {
    const { container } = renderWithProviders(
      <CreditCardsOverview cards={[]} loans={[loan()]} />
    )
    expect(container.textContent).toBe("")
  })
})

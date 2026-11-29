import { useState } from "react"
import { cleanup, fireEvent, screen, within } from "@testing-library/react"
import { afterEach, describe, expect, it, vi } from "vitest"
import { es, renderWithProviders } from "@/test/table-test-utils"
import { formatAmount } from "@/utils/helpers/format-amount"
import { AccountBalanceChart } from "./account-balance-chart"
import { CategoryBreakdownChart } from "./category-breakdown-chart"
import { TrendsChart } from "./trends-chart"

vi.mock("recharts", () => ({
  ResponsiveContainer: () => null,
  CartesianGrid: () => null,
  Line: () => null,
  LineChart: () => null,
  ReferenceLine: () => null,
  Tooltip: () => null,
  XAxis: () => null,
  YAxis: () => null,
}))

afterEach(cleanup)

const money = (cents: number) => formatAmount(cents)

describe("Dashboard charts", () => {
  it("ranks categories by value and keeps the remaining categories available", () => {
    const categories = Array.from({ length: 6 }, (_, index) => ({
      categoryId: String(index),
      categoryName: `Categoría ${index}`,
      percentage: index * 5,
      totalAmountCents: index * 100,
      transactionCount: index,
    }))
    renderWithProviders(
      <CategoryBreakdownChart
        kind="expense"
        data={categories}
        loading={false}
      />
    )

    const firstList = screen.getAllByRole("list")[0]
    expect(within(firstList).getAllByRole("listitem")).toHaveLength(5)
    expect(within(firstList).getAllByRole("listitem")[0].textContent).toContain(
      "Categoría 5"
    )
    expect(
      screen.getByText(money(1500), { normalizer: (text) => text })
    ).toBeTruthy()

    // Same text on server and browser: no ICU-dependent space before "%".
    expect(within(firstList).getAllByRole("listitem")[0].textContent).toContain(
      "25%"
    )

    const disclosure = screen.getByText("Ver más categorías (1)")
    fireEvent.click(disclosure)
    expect(disclosure.closest("details")?.open).toBe(true)
    // Extra rows scroll inside a capped, labelled region.
    const region = screen.getByRole("region", {
      name: "Ver más categorías (1)",
    })
    expect(region.className).toContain("max-h-72")
    expect(region.className).toContain("overflow-y-auto")
    expect(
      within(disclosure.closest("details")!).getByText("Categoría 0")
    ).toBeTruthy()
  })

  it("adds signed balances and keeps selections when accounts are refreshed", () => {
    const accounts = [
      {
        accountId: "a",
        accountName: "Cuenta corriente",
        accountType: "CHECKING",
        balanceCents: 120000,
        percentage: 0,
      },
      {
        accountId: "b",
        accountName: "Tarjeta de crédito",
        accountType: "CREDIT_CARD",
        balanceCents: -45000,
        percentage: 0,
      },
    ]
    function RefreshableAccounts() {
      const [refresh, setRefresh] = useState(false)
      return (
        <>
          <button type="button" onClick={() => setRefresh(true)}>
            Actualizar cuentas
          </button>
          <AccountBalanceChart
            data={refresh ? [...accounts].reverse() : accounts}
            loading={false}
          />
        </>
      )
    }
    renderWithProviders(<RefreshableAccounts />)

    expect(screen.getByRole("status").textContent).toBe(money(75000))
    const exact = { normalizer: (text: string) => text }
    expect(screen.getAllByText(money(120000), exact)).toHaveLength(2)
    expect(screen.getAllByText(money(-45000), exact)).toHaveLength(2)
    fireEvent.click(
      screen.getByRole("checkbox", { name: accounts[0].accountName })
    )
    expect(screen.getByRole("status").textContent).toBe(money(-45000))

    fireEvent.click(screen.getByRole("button", { name: "Actualizar cuentas" }))
    expect(screen.getByRole("status").textContent).toBe(money(-45000))
    fireEvent.click(
      screen.getByRole("checkbox", { name: accounts[1].accountName })
    )
    expect(
      screen.getByText(es("dashboard.pies.balanceByAccount.noneSelected"))
    ).toBeTruthy()
  })

  it("toggles series and exposes exact values in a disclosure", async () => {
    renderWithProviders(
      <TrendsChart
        data={[
          {
            date: "2026-01-01",
            incomeCents: 10000,
            expensesCents: 2200,
            netAmountCents: 7800,
            balanceCents: 10000,
            savingsCents: 7800,
          },
        ]}
        groupBy="month"
        loading={false}
      />
    )
    expect(
      screen.getByText("+" + money(7800), { normalizer: (text) => text })
    ).toBeTruthy()
    const income = screen.getByRole("button", { name: "Ingresos" })
    const expenses = screen.getByRole("button", { name: "Gastos" })
    const net = screen.getByRole("button", { name: "Neto" })
    expect(income.getAttribute("aria-pressed")).toBe("true")
    expect(net.getAttribute("aria-pressed")).toBe("false")

    fireEvent.click(expenses)
    expect(income.getAttribute("aria-disabled")).toBe("true")
    fireEvent.click(income)
    expect(income.getAttribute("aria-pressed")).toBe("true")
    fireEvent.click(net)
    fireEvent.click(screen.getByText(es("dashboard.charts.showValues")))
    const table = await screen.findByRole("table")
    expect(
      within(table).getByText(money(7800), { normalizer: (text) => text })
    ).toBeTruthy()
    expect(within(table).queryByText("Gastos")).toBeNull()
    expect(within(table).getByRole("rowheader").textContent).toContain("2026")
  })
})

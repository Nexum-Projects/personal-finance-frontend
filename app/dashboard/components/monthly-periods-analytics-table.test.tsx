import { cleanup, fireEvent, screen, within } from "@testing-library/react"
import { afterEach, describe, expect, it, vi } from "vitest"
import type { MonthlyPeriodAnalytics } from "@/app/actions/monthly-periods/analytics"
import { getMonthlyBudgetsAnalyticsByMonthlyPeriod } from "@/app/actions/monthly-budgets/analytics"
import { es, renderWithProviders } from "@/test/table-test-utils"
import { formatAmount } from "@/utils/helpers/format-amount"
import { MonthlyPeriodsAnalyticsTable } from "./monthly-periods-analytics-table"

vi.mock("@/app/actions/monthly-budgets/analytics", () => ({
  getMonthlyBudgetsAnalyticsByMonthlyPeriod: vi.fn(),
}))

const getDetails = vi.mocked(getMonthlyBudgetsAnalyticsByMonthlyPeriod)

const older: MonthlyPeriodAnalytics = {
  monthlyPeriodId: "september",
  year: 2026,
  month: 9,
  initialSavingCents: 50000,
  incomeCents: 920000,
  expensesCents: 741000,
  balanceCents: 129000,
  finalSavingCents: 179000,
  accumulatedSavingCents: 179000,
}

const latest: MonthlyPeriodAnalytics = {
  ...older,
  monthlyPeriodId: "november",
  month: 11,
  accumulatedSavingCents: 358000,
}

function renderAnalytics() {
  return renderWithProviders(
    <MonthlyPeriodsAnalyticsTable
      data={[latest, older]}
      currentYear={2026}
      onYearChange={vi.fn()}
      availableYears={[2026, 2025]}
      loading={false}
      error={null}
    />
  )
}

afterEach(() => {
  cleanup()
  getDetails.mockReset()
})

describe("Monthly budget analytics", () => {
  it("starts with the latest month and uses its closing accumulated savings as the annual total", () => {
    renderAnalytics()

    const monthPicker = screen.getByRole("combobox", {
      name: es("dashboard.monthlyAnalytics.month"),
    }) as HTMLSelectElement
    expect(monthPicker.value).toBe(latest.monthlyPeriodId)

    const row = screen.getByRole("row", { name: /^Ahorro acumulado/ })
    expect(within(row).getAllByRole("cell").at(-1)?.textContent).toBe(
      formatAmount(latest.accumulatedSavingCents)
    )
  })

  it("keeps loading, error and empty states distinct and retries the selected month", async () => {
    getDetails
      .mockResolvedValueOnce({
        status: "error",
        errors: [{ title: "Error", message: "Error de prueba" }],
      })
      .mockResolvedValueOnce({ status: "success", data: { data: [] } })
    renderAnalytics()

    fireEvent.click(
      screen.getByRole("button", {
        name: es("dashboard.monthlyAnalytics.viewBudgetsTooltip"),
      })
    )

    expect(screen.getByRole("status").textContent).toBe(es("common.loading"))
    expect((await screen.findByRole("alert")).textContent).toBe(
      "Error de prueba"
    )
    fireEvent.click(
      screen.getByRole("button", {
        name: es("dashboard.monthlyAnalytics.retry"),
      })
    )
    expect(
      (await screen.findByText(es("dashboard.monthlyAnalytics.dialog.empty")))
        .textContent
    ).toBe(es("dashboard.monthlyAnalytics.dialog.empty"))
    expect(getDetails.mock.calls).toEqual([["november"], ["november"]])
  })
})

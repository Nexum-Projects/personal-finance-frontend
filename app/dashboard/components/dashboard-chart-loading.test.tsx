import {
  act,
  cleanup,
  fireEvent,
  screen,
  waitFor,
  within,
} from "@testing-library/react"
import { afterEach, expect, it, vi } from "vitest"
import { renderWithProviders, es } from "@/test/table-test-utils"
import { getTrends } from "@/app/actions/analytics"
import type { TrendData } from "@/app/actions/analytics/types"
import type { ActionResponse } from "@/app/actions/types"
import { DashboardContent } from "./dashboard-content"

vi.mock("@/app/actions/analytics", () => ({
  getAnalyticsSummary: async () => ({
    status: "success",
    data: {
      totalIncomeCents: 0,
      totalExpensesCents: 0,
      totalBalanceCents: 0,
      totalAccounts: 0,
      netAmountCents: 0,
      growthPercentage: null,
      savingsCents: 0,
    },
  }),
  getExpenseCategoryBreakdown: async () => ({ status: "success", data: [] }),
  getIncomeCategoryBreakdown: async () => ({ status: "success", data: [] }),
  getAccountBalanceBreakdown: async () => ({ status: "success", data: [] }),
  getTrends: vi.fn(),
}))

vi.mock("@/app/actions/monthly-periods/analytics", () => ({
  getMonthlyPeriodsAnalytics: vi.fn(),
}))
vi.mock("./monthly-periods-analytics-table", () => ({
  MonthlyPeriodsAnalyticsTable: () => null,
}))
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

it("keeps the latest chart data when an earlier grouping responds last", async () => {
  let finishOriginalRequest!: (
    data: Awaited<ActionResponse<TrendData[]>>
  ) => void
  const originalRequest: ActionResponse<TrendData[]> = new Promise(
    (resolve) => {
      finishOriginalRequest = resolve
    }
  )
  const trend: TrendData = {
    date: "2026-01-01",
    incomeCents: 10000,
    expensesCents: 2000,
    netAmountCents: 8000,
    savingsCents: 8000,
    balanceCents: 8000,
  }
  vi.mocked(getTrends)
    .mockReturnValueOnce(originalRequest)
    .mockResolvedValueOnce({ status: "success", data: [trend] })

  renderWithProviders(
    <DashboardContent
      initialSummary={null}
      initialExpenseCategories={[]}
      initialIncomeCategories={[]}
      initialTrends={[]}
      initialTotalAccounts={0}
      initialAccountBalanceBreakdown={[]}
      initialMonthlyPeriodsAnalytics={[]}
      initialMonthlyAnalyticsFailed={false}
      initialAnalyticsYear={2026}
      availableYears={[2026]}
      creditCards={[]}
    />
  )

  const grouping = within(
    screen.getByRole("group", { name: es("dashboard.trends.groupBy") })
  ).getByRole("button", { name: es("dashboard.trends.groupBy.month") })
  expect(screen.getAllByText(es("common.loading"))).toHaveLength(4)
  fireEvent.click(grouping)
  await waitFor(() =>
    expect(getTrends).toHaveBeenLastCalledWith(
      expect.objectContaining({ groupBy: "month" })
    )
  )
  fireEvent.click(await screen.findByText(es("dashboard.charts.showValues")))
  expect(
    await screen.findByRole("rowheader", { name: "enero de 2026" })
  ).toBeTruthy()

  await act(async () => {
    finishOriginalRequest({
      status: "success",
      data: [{ ...trend, date: "2025-12-31" }],
    })
  })
  expect(screen.getByRole("rowheader", { name: "enero de 2026" })).toBeTruthy()
  expect(
    screen.queryByRole("rowheader", { name: "diciembre de 2025" })
  ).toBeNull()
})

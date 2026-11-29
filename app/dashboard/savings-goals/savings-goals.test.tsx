import type { ReactNode } from "react"
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest"
import { cleanup, fireEvent, screen, waitFor } from "@testing-library/react"
import { toast } from "sonner"
import {
  achieveSavingsGoal,
  cancelSavingsGoal,
  createSavingsGoal,
  findManySavingsGoals,
  findSavingsGoal,
  removeSavingsGoal,
  updateSavingsGoal,
  type SavingsGoal,
} from "@/app/actions/savings-goals"
import { savingsGoalPayload } from "@/app/actions/savings-goals/schema"
import { es, renderWithProviders } from "@/test/table-test-utils"
import { formatAmount } from "@/utils/helpers/format-amount"
import EditSavingsGoalPage from "./[id]/edit/page"
import { GoalActions } from "./components/goal-actions"
import { GoalCard } from "./components/goal-card"
import { GoalForm } from "./components/goal-form"
import { formatYearMonth } from "./components/goal-format"
import { SavingsGoalsOverview } from "./components/savings-goals-overview"
import NewSavingsGoalPage from "./new/page"
import SavingsGoalsPage from "./page"

const push = vi.fn()
const refresh = vi.fn()

vi.mock("@/app/actions/auth/getSession", () => ({
  default: async () => ({
    preferredLanguage: "ES",
    timeZone: "AMERICA_GUATEMALA",
    preferredCurrency: "GTQ",
  }),
}))
vi.mock("next/navigation", () => ({
  useRouter: () => ({ push, refresh }),
  notFound: () => {
    throw new Error("NEXT_NOT_FOUND")
  },
}))
vi.mock("sonner", () => ({ toast: { success: vi.fn(), error: vi.fn() } }))
vi.mock("@/app/actions/savings-goals", () => ({
  findManySavingsGoals: vi.fn(),
  findSavingsGoal: vi.fn(),
  createSavingsGoal: vi.fn(),
  updateSavingsGoal: vi.fn(),
  achieveSavingsGoal: vi.fn(),
  cancelSavingsGoal: vi.fn(),
  removeSavingsGoal: vi.fn(),
}))
vi.mock("@/app/actions/accounts", () => ({
  findManyAccounts: vi.fn(async () => ({
    status: "success",
    data: { data: accounts },
  })),
}))
// El diálogo de confirmación real vive en el layout: aquí se confirma de inmediato.
vi.mock("@/stores/confirmation-dialog-store", () => ({
  useConfirmationDialogStore: () => ({
    confirmationDialog: (options: { onConfirm: () => void }) =>
      options.onConfirm(),
  }),
}))
// El menú «⋯» de Radix no se abre en jsdom: se renderizan sus entradas directamente.
vi.mock("@/components/dashboard/data-table-row-actions", () => {
  function Item({
    children,
    onClick,
    href,
  }: Readonly<{ children: ReactNode; onClick?: () => void; href?: string }>) {
    return href ? (
      <a href={href}>{children}</a>
    ) : (
      <button type="button" onClick={onClick}>
        {children}
      </button>
    )
  }
  function Separator() {
    return null
  }
  function DataTableRowActions({
    children,
  }: Readonly<{ children: ReactNode }>) {
    return <div>{children}</div>
  }
  return {
    DataTableRowActions: Object.assign(DataTableRowActions, {
      Item,
      Separator,
    }),
  }
})

const accounts = [
  {
    id: "bank",
    name: "Corriente",
    accountType: "BANK",
    currentBalanceCents: 50000,
    currency: "GTQ",
    createdAt: "",
    updatedAt: "",
  },
  {
    id: "savings",
    name: "Ahorro",
    accountType: "SAVINGS",
    currentBalanceCents: 1200000,
    currency: "GTQ",
    createdAt: "",
    updatedAt: "",
  },
]

const q = (cents: number) => formatAmount(cents, "GTQ")
const ok = <T,>(data: T) => ({ status: "success" as const, data })
const apiError = {
  status: "error" as const,
  errors: [{ title: "Error", message: "Only ACTIVE goals can change status" }],
}

function goal(overrides: Partial<SavingsGoal> = {}): SavingsGoal {
  return {
    id: "g1",
    name: "Carro",
    targetAmountCents: 5000000,
    targetDate: null,
    priority: 1,
    status: "ACTIVE",
    cancelledAt: null,
    accounts: [{ id: "savings", name: "Ahorro", currentBalanceCents: 1200000 }],
    allocatedCents: 1200000,
    progressPercent: 24,
    reachable: false,
    monthlyRateCents: 250000,
    projectedMonths: 16,
    projectedDate: "2028-03",
    monthsAheadOrBehind: null,
    createdAt: "",
    updatedAt: "",
    ...overrides,
  }
}

const text = () => document.body.textContent ?? ""

beforeEach(() => {
  vi.clearAllMocks()
})
afterEach(cleanup)

describe("formato", () => {
  it("muestra el mes proyectado en el idioma del usuario", () => {
    expect(formatYearMonth("2028-03", "es-GT")).toMatch(/mar.*2028/)
  })

  it("convierte el objetivo a centavos y quita la fecha vacía", () => {
    expect(
      savingsGoalPayload({
        name: "Carro",
        target: 50000.5,
        targetDate: "",
        accountIds: ["savings"],
      })
    ).toEqual({
      name: "Carro",
      targetAmountCents: 5000050,
      targetDate: null,
      accountIds: ["savings"],
    })
  })
})

describe("GoalCard", () => {
  it("muestra avance, barra, proyección y cuentas", () => {
    renderWithProviders(<GoalCard goal={goal()} />)
    expect(text()).toContain(`${q(1200000)} de ${q(5000000)}`)
    expect(text()).toContain("24 %")
    expect((screen.getByRole("progressbar") as HTMLProgressElement).value).toBe(
      24
    )
    expect(text()).toMatch(/A este ritmo la alcanzas en 16 meses \(mar.*2028\)/)
    expect(text()).toContain("Cuentas: Ahorro")
  })

  it("cubre alcanzable, sin proyección, un mes, adelanto y retraso", () => {
    const cases: [Partial<SavingsGoal>, RegExp][] = [
      [{ reachable: true }, /Lo ahorrado ya cubre esta meta/],
      [
        { projectedMonths: null, projectedDate: null },
        /Al ritmo actual no se alcanza/,
      ],
      [
        {
          projectedMonths: 1,
          projectedDate: "2026-12",
          monthsAheadOrBehind: 0,
        },
        /el próximo mes .* · Justo en tu fecha/,
      ],
      [{ monthsAheadOrBehind: 2 }, /2 meses antes de tu fecha/],
      [{ monthsAheadOrBehind: -3 }, /3 meses después de tu fecha/],
    ]
    for (const [overrides, expected] of cases) {
      renderWithProviders(<GoalCard goal={goal(overrides)} />)
      expect(text()).toMatch(expected)
      cleanup()
    }
  })

  it("las metas cerradas no muestran proyección ni acciones de edición", () => {
    renderWithProviders(
      <GoalCard goal={goal({ status: "ACHIEVED", progressPercent: 100 })} />
    )
    expect(text()).toContain(es("savingsGoals.status.ACHIEVED"))
    expect(text()).not.toContain("A este ritmo")
    expect(screen.queryByText(es("savingsGoals.actions.edit"))).toBeNull()
    expect(screen.getByText(es("savingsGoals.actions.delete"))).toBeTruthy()
  })
})

describe("GoalActions", () => {
  it("cumple, cancela y elimina con confirmación", async () => {
    vi.mocked(achieveSavingsGoal).mockResolvedValue(ok(goal()))
    vi.mocked(cancelSavingsGoal).mockResolvedValue(apiError)
    vi.mocked(removeSavingsGoal).mockResolvedValue(ok(undefined))
    renderWithProviders(<GoalActions goal={goal()} />)
    expect(
      screen
        .getByText(es("savingsGoals.actions.edit"))
        .closest("a")
        ?.getAttribute("href")
    ).toBe("/dashboard/savings-goals/g1/edit")

    fireEvent.click(screen.getByText(es("savingsGoals.actions.achieve")))
    await waitFor(() =>
      expect(toast.success).toHaveBeenCalledWith(
        es("savingsGoals.toast.achieved")
      )
    )
    fireEvent.click(screen.getByText(es("savingsGoals.actions.cancel")))
    await waitFor(() => expect(toast.error).toHaveBeenCalled())
    fireEvent.click(screen.getByText(es("savingsGoals.actions.delete")))
    await waitFor(() => expect(removeSavingsGoal).toHaveBeenCalledWith("g1"))
    expect(refresh).toHaveBeenCalledTimes(2)
  })
})

describe("GoalForm", () => {
  it("pide al menos una cuenta y crea la meta", async () => {
    vi.mocked(createSavingsGoal).mockResolvedValue(ok(goal()))
    renderWithProviders(<GoalForm accounts={accounts} />)
    // Las cuentas de ahorro aparecen primero.
    const boxes = screen.getAllByRole("checkbox")
    expect(boxes[0].closest("label")?.textContent).toContain("Ahorro")

    fireEvent.change(
      screen.getByLabelText(es("savingsGoals.form.name.label")),
      {
        target: { value: "Carro" },
      }
    )
    fireEvent.change(
      screen.getByLabelText(es("savingsGoals.form.target.label")),
      { target: { value: "50000" } }
    )
    fireEvent.click(screen.getByRole("button", { name: es("common.save") }))
    await screen.findByText("Elige al menos una cuenta")
    expect(createSavingsGoal).not.toHaveBeenCalled()

    fireEvent.click(boxes[0])
    fireEvent.click(screen.getByRole("button", { name: es("common.save") }))
    await waitFor(() =>
      expect(createSavingsGoal).toHaveBeenCalledWith(
        expect.objectContaining({
          name: "Carro",
          target: 50000,
          accountIds: ["savings"],
        })
      )
    )
    await waitFor(() =>
      expect(push).toHaveBeenCalledWith("/dashboard/savings-goals")
    )
  })

  it("edita una meta y avisa si el API falla", async () => {
    vi.mocked(updateSavingsGoal).mockResolvedValue(apiError)
    renderWithProviders(<GoalForm accounts={accounts} goal={goal()} />)
    const savings = screen.getAllByRole("checkbox")[0] as HTMLInputElement
    expect(savings.checked).toBe(true)
    fireEvent.click(savings)
    fireEvent.click(screen.getAllByRole("checkbox")[1])
    fireEvent.click(screen.getByRole("button", { name: es("common.save") }))
    await waitFor(() =>
      expect(updateSavingsGoal).toHaveBeenCalledWith(
        "g1",
        expect.objectContaining({ accountIds: ["bank"], target: 50000 })
      )
    )
    await waitFor(() => expect(toast.error).toHaveBeenCalled())
    expect(push).not.toHaveBeenCalled()
  })
})

describe("páginas", () => {
  it("la lista filtra por estado y muestra el ritmo", async () => {
    vi.mocked(findManySavingsGoals).mockResolvedValue(ok([goal()]))
    renderWithProviders(
      await SavingsGoalsPage({ searchParams: Promise.resolve({}) })
    )
    expect(findManySavingsGoals).toHaveBeenCalledWith("ACTIVE")
    expect(text()).toContain(`Ritmo de ahorro: ${q(250000)} al mes`)
    expect(
      screen
        .getByRole("link", { name: es("savingsGoals.filter.ACTIVE") })
        .getAttribute("aria-current")
    ).toBe("page")
  })

  it("«Todas» pide sin filtro y muestra el vacío; un error se avisa", async () => {
    vi.mocked(findManySavingsGoals).mockResolvedValueOnce(ok([]))
    renderWithProviders(
      await SavingsGoalsPage({
        searchParams: Promise.resolve({ status: "ALL" }),
      })
    )
    expect(findManySavingsGoals).toHaveBeenCalledWith(undefined)
    expect(screen.getByText(es("savingsGoals.empty"))).toBeTruthy()
    cleanup()

    vi.mocked(findManySavingsGoals).mockResolvedValueOnce(apiError)
    renderWithProviders(
      await SavingsGoalsPage({ searchParams: Promise.resolve({}) })
    )
    expect(screen.getByText(es("savingsGoals.errorLoad"))).toBeTruthy()
  })

  it("alta y edición cargan cuentas; la edición devuelve 404", async () => {
    renderWithProviders(await NewSavingsGoalPage())
    expect(screen.getByText(es("savingsGoals.newTitle"))).toBeTruthy()
    expect(screen.getAllByRole("checkbox")).toHaveLength(2)
    cleanup()

    vi.mocked(findSavingsGoal).mockResolvedValueOnce(ok(goal()))
    renderWithProviders(
      await EditSavingsGoalPage({ params: Promise.resolve({ id: "g1" }) })
    )
    expect(
      (
        screen.getByLabelText(
          es("savingsGoals.form.name.label")
        ) as HTMLInputElement
      ).value
    ).toBe("Carro")

    vi.mocked(findSavingsGoal).mockResolvedValueOnce(apiError)
    await expect(
      EditSavingsGoalPage({ params: Promise.resolve({ id: "x" }) })
    ).rejects.toThrow("NEXT_NOT_FOUND")
  })
})

describe("Inicio", () => {
  it("muestra hasta 3 metas activas y nada si no hay", () => {
    renderWithProviders(
      <SavingsGoalsOverview
        goals={[
          goal({ id: "1", name: "Uno" }),
          goal({ id: "2", name: "Dos" }),
          goal({ id: "3", name: "Tres" }),
          goal({ id: "4", name: "Cuatro" }),
          goal({ id: "5", name: "Cerrada", status: "CANCELLED" }),
        ]}
      />
    )
    expect(screen.getAllByRole("progressbar")).toHaveLength(3)
    expect(text()).not.toContain("Cuatro")
    expect(
      screen
        .getByRole("link", { name: es("savingsGoals.home.viewAll") })
        .getAttribute("href")
    ).toBe("/dashboard/savings-goals")
    cleanup()

    const { container } = renderWithProviders(
      <SavingsGoalsOverview goals={[]} />
    )
    expect(container.textContent).toBe("")
  })
})

import { afterEach, beforeEach, describe, expect, it, vi } from "vitest"
import { cleanup, fireEvent, screen, waitFor } from "@testing-library/react"
import { toast } from "sonner"
import {
  findBudgetTemplate,
  removeBudgetTemplate,
  saveBudgetTemplate,
  saveBudgetTemplateFromPeriod,
  type BudgetTemplate,
} from "@/app/actions/budget-templates"
import {
  budgetTemplatePayload,
  budgetTemplateSchema,
} from "@/app/actions/budget-templates/schema"
import { findManyCategories } from "@/app/actions/categories"
import type { Category } from "@/app/actions/categories/types"
import { es, renderWithProviders } from "@/test/table-test-utils"
import { DetailMonthlyPeriodActions } from "../[id]/components/detail-monthly-period-actions"
import { BudgetTemplateForm } from "./budget-template-form"
import { DeleteBudgetTemplateButton } from "./delete-budget-template-button"
import BudgetTemplatePage from "./page"

const push = vi.fn()
const refresh = vi.fn()

vi.mock("@/app/actions/auth/getSession", () => ({
  default: async () => ({
    preferredLanguage: "ES",
    timeZone: "AMERICA_GUATEMALA",
    preferredCurrency: "GTQ",
  }),
}))
vi.mock("next/navigation", () => ({ useRouter: () => ({ push, refresh }) }))
vi.mock("sonner", () => ({ toast: { success: vi.fn(), error: vi.fn() } }))
vi.mock("@/app/actions/budget-templates", () => ({
  findBudgetTemplate: vi.fn(),
  saveBudgetTemplate: vi.fn(),
  saveBudgetTemplateFromPeriod: vi.fn(),
  removeBudgetTemplate: vi.fn(),
}))
vi.mock("@/app/actions/categories", () => ({ findManyCategories: vi.fn() }))
vi.mock("@/app/actions/monthly-periods", () => ({
  removeMonthlyPeriod: vi.fn(),
  reactivateMonthlyPeriod: vi.fn(),
}))
// El diálogo de confirmación real vive en el layout: aquí se confirma de inmediato.
vi.mock("@/stores/confirmation-dialog-store", () => ({
  useConfirmationDialogStore: () => ({
    confirmationDialog: (options: { onConfirm: () => void }) =>
      options.onConfirm(),
  }),
}))

const category = (id: string, name: string, isActive = true): Category => ({
  id,
  name,
  categoryType: "EXPENSE",
  isActive,
  createdAt: "",
  updatedAt: "",
})
const food = category("food", "Comida")
const transport = category("transport", "Transporte")

const template: BudgetTemplate = {
  id: "tpl",
  initialSavingCents: 50000,
  items: [
    { id: "i1", budgetedCents: 200000, category: food },
    {
      id: "i2",
      budgetedCents: 1000,
      category: category("old", "Revistas", false),
    },
  ],
  createdAt: "",
  updatedAt: "",
}

const ok = <T,>(data: T) => ({ status: "success" as const, data })
const apiError = {
  status: "error" as const,
  errors: [
    { title: "Error", message: "Monthly period has no active expense budgets" },
  ],
}
const text = () => document.body.textContent ?? ""
const save = () =>
  fireEvent.click(screen.getByRole("button", { name: es("common.save") }))

beforeEach(() => vi.clearAllMocks())
afterEach(cleanup)

describe("budgetTemplateSchema", () => {
  it("convierte a centavos y deja el ahorro vacío en null", () => {
    expect(
      budgetTemplatePayload({ items: [{ categoryId: "food", amount: 2000.5 }] })
    ).toEqual({
      initialSavingCents: null,
      items: [{ categoryId: "food", budgetedCents: 200050 }],
    })
  })

  it("rechaza la lista vacía y las categorías repetidas", () => {
    expect(budgetTemplateSchema.safeParse({ items: [] }).success).toBe(false)
    const repeated = budgetTemplateSchema.safeParse({
      items: [
        { categoryId: "food", amount: 1 },
        { categoryId: "food", amount: 2 },
      ],
    })
    expect(repeated.error?.issues[0].message).toBe(
      "Cada categoría puede aparecer una sola vez"
    )
  })
})

describe("BudgetTemplatePage", () => {
  it("sin plantilla muestra cómo empezar", async () => {
    vi.mocked(findBudgetTemplate).mockResolvedValue(ok(null))
    vi.mocked(findManyCategories).mockResolvedValue(
      ok({ data: [food] }) as never
    )
    renderWithProviders(await BudgetTemplatePage())
    expect(text()).toContain(es("monthlyPeriods.template.title"))
    expect(text()).toContain(es("monthlyPeriods.template.empty"))
    expect(
      screen.queryByRole("button", {
        name: es("monthlyPeriods.template.delete"),
      })
    ).toBeNull()
  })

  it("con plantilla ofrece eliminarla en la cabecera", async () => {
    vi.mocked(findBudgetTemplate).mockResolvedValue(ok(template))
    vi.mocked(findManyCategories).mockResolvedValue(
      ok({ data: [food] }) as never
    )
    renderWithProviders(await BudgetTemplatePage())
    expect(
      screen.getByRole("button", { name: es("monthlyPeriods.template.delete") })
    ).toBeTruthy()
    expect(text()).not.toContain(es("monthlyPeriods.template.empty"))
  })

  it("avisa sin romper si el API falla", async () => {
    vi.mocked(findBudgetTemplate).mockResolvedValue(apiError)
    vi.mocked(findManyCategories).mockResolvedValue(
      ok({ data: [food] }) as never
    )
    renderWithProviders(await BudgetTemplatePage())
    expect(text()).toContain(es("monthlyPeriods.template.errorLoad"))
  })
})

describe("BudgetTemplateForm", () => {
  it("carga la plantilla, avisa de la categoría inactiva y guarda sin ella", async () => {
    vi.mocked(saveBudgetTemplate).mockResolvedValue(ok(template))
    renderWithProviders(
      <BudgetTemplateForm categories={[food, transport]} template={template} />
    )
    expect(text()).toMatch(/no se aplicarán.*Revistas/)
    fireEvent.change(
      screen.getByLabelText(es("monthlyPeriods.budgets.form.budgeted.label")),
      { target: { value: "2500" } }
    )
    save()
    await waitFor(() =>
      expect(saveBudgetTemplate).toHaveBeenCalledWith({
        initialSaving: 500,
        items: [{ categoryId: "food", amount: 2500 }],
      })
    )
    await waitFor(() =>
      expect(push).toHaveBeenCalledWith("/dashboard/monthly-periods")
    )
  })

  it("pide la categoría de una línea nueva y quita líneas", async () => {
    renderWithProviders(
      <BudgetTemplateForm categories={[food, transport]} template={null} />
    )
    save()
    await screen.findByText("Agrega al menos una categoría")
    fireEvent.click(
      screen.getByRole("button", {
        name: es("monthlyPeriods.template.addItem"),
      })
    )
    save()
    await screen.findByText("La categoría es requerida")
    fireEvent.click(
      screen.getByRole("button", {
        name: es("monthlyPeriods.template.removeItem"),
      })
    )
    expect(
      screen.queryByLabelText(es("monthlyPeriods.budgets.form.budgeted.label"))
    ).toBeNull()
    expect(saveBudgetTemplate).not.toHaveBeenCalled()
  })

  it("elimina la plantilla y avisa si el API falla", async () => {
    vi.mocked(removeBudgetTemplate).mockResolvedValueOnce(apiError)
    renderWithProviders(<DeleteBudgetTemplateButton />)
    const remove = screen.getByRole("button", {
      name: es("monthlyPeriods.template.delete"),
    })
    fireEvent.click(remove)
    await waitFor(() => expect(toast.error).toHaveBeenCalled())
    expect(push).not.toHaveBeenCalled()

    vi.mocked(removeBudgetTemplate).mockResolvedValueOnce(ok(undefined))
    fireEvent.click(remove)
    await waitFor(() =>
      expect(push).toHaveBeenCalledWith("/dashboard/monthly-periods")
    )
  })
})

describe("Guardar como plantilla", () => {
  const period = {
    id: "p1",
    year: 2026,
    month: 11,
    initialSavingCents: 0,
    isActive: true,
    createdAt: "",
    updatedAt: "",
  }
  const click = () =>
    fireEvent.click(
      screen.getByRole("button", {
        name: es("monthlyPeriods.template.saveFromPeriod"),
      })
    )

  it("guarda el periodo como plantilla y lleva a la plantilla", async () => {
    vi.mocked(saveBudgetTemplateFromPeriod).mockResolvedValue(ok(template))
    renderWithProviders(<DetailMonthlyPeriodActions monthlyPeriod={period} />)
    click()
    await waitFor(() =>
      expect(push).toHaveBeenCalledWith("/dashboard/monthly-periods/template")
    )
    expect(saveBudgetTemplateFromPeriod).toHaveBeenCalledWith("p1")
    expect(toast.success).toHaveBeenCalledWith(
      es("monthlyPeriods.template.toast.saved")
    )
  })

  it("avisa si el periodo no tiene presupuestos", async () => {
    vi.mocked(saveBudgetTemplateFromPeriod).mockResolvedValue(apiError)
    renderWithProviders(<DetailMonthlyPeriodActions monthlyPeriod={period} />)
    click()
    await waitFor(() => expect(toast.error).toHaveBeenCalled())
    expect(push).not.toHaveBeenCalled()
  })
})

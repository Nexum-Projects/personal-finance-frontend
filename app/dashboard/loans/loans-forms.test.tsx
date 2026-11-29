import type { ReactNode } from "react"
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest"
import { cleanup, fireEvent, screen, waitFor } from "@testing-library/react"
import { toast } from "sonner"
import {
  createLoan,
  createLoanPayment,
  findLoan,
  removeLoan,
  removeLoanPayment,
  updateLoan,
  updateLoanPayment,
  type Loan,
} from "@/app/actions/loans"
import { es, renderWithProviders } from "@/test/table-test-utils"
import EditLoanPage from "./[id]/edit/page"
import { DetailLoanActions } from "./components/detail-loan-actions"
import { LoanForm } from "./components/loan-form"
import { LoanPayments } from "./components/loan-payments"
import { LoansRowActions } from "./components/loans-row-actions"
import { notifyActionError } from "./components/notify-action-error"
import NewLoanPage from "./new/page"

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
vi.mock("@/app/actions/loans", () => ({
  findLoan: vi.fn(),
  createLoan: vi.fn(),
  updateLoan: vi.fn(),
  removeLoan: vi.fn(),
  createLoanPayment: vi.fn(),
  updateLoanPayment: vi.fn(),
  removeLoanPayment: vi.fn(),
}))
vi.mock("@/app/actions/accounts", () => ({
  findManyAccounts: vi.fn(async () => ({
    status: "success",
    data: { data: [{ id: "acc-1", name: "Banco de prueba" }] },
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

const ok = <T,>(data: T) => ({ status: "success" as const, data })
const apiError = {
  status: "error" as const,
  errors: [{ title: "Error", message: "Payments exceed the pending amount" }],
}

function loan(overrides: Partial<Loan> = {}): Loan {
  return {
    id: "l1",
    personName: "Persona A",
    direction: "LENT",
    principalCents: 100000,
    loanDate: "2026-11-01",
    dueDate: null,
    note: null,
    account: {
      id: "acc-1",
      name: "Banco de prueba",
      accountType: "BANK",
      currentBalanceCents: 0,
    },
    interestModel: "NONE",
    interestRatePercent: null,
    interestRatePeriod: null,
    termMonths: null,
    paidCents: 0,
    pendingCents: 100000,
    accruedInterestCents: 0,
    installmentCents: null,
    totalToPayCents: 100000,
    status: "OPEN",
    nextDueDate: null,
    createdAt: "",
    updatedAt: "",
    payments: [],
    ...overrides,
  }
}

const accounts = [
  {
    id: "acc-1",
    name: "Banco de prueba",
    accountType: "BANK",
    currentBalanceCents: 0,
    currency: "GTQ",
    createdAt: "",
    updatedAt: "",
  },
]

const input = (label: string) => screen.getByLabelText(label)

beforeEach(() => {
  vi.clearAllMocks()
})
afterEach(cleanup)

describe("LoanForm", () => {
  it("crea un préstamo y abre su detalle", async () => {
    vi.mocked(createLoan).mockResolvedValue(ok(loan({ id: "nuevo" })))
    renderWithProviders(<LoanForm accounts={accounts} today="2026-11-29" />)

    fireEvent.change(input(es("loans.form.person.label")), {
      target: { value: "Persona A" },
    })
    fireEvent.change(input(es("loans.form.amount.label")), {
      target: { value: "1000" },
    })
    fireEvent.click(screen.getByRole("button", { name: es("common.save") }))

    await waitFor(() => expect(createLoan).toHaveBeenCalled())
    expect(vi.mocked(createLoan).mock.calls[0][0]).toMatchObject({
      personName: "Persona A",
      direction: "LENT",
      principal: 1000,
      loanDate: "2026-11-29",
      interestModel: "NONE",
    })
    await waitFor(() =>
      expect(push).toHaveBeenCalledWith("/dashboard/loans/nuevo")
    )
    expect(toast.success).toHaveBeenCalledWith(es("loans.toast.created"))
  })

  it("no envía sin persona ni monto", async () => {
    renderWithProviders(<LoanForm accounts={accounts} today="2026-11-29" />)
    fireEvent.click(screen.getByRole("button", { name: es("common.save") }))
    await screen.findByText("La persona es requerida")
    expect(createLoan).not.toHaveBeenCalled()
  })

  it("edita con interés: muestra tasa, plazo y la vista previa", async () => {
    vi.mocked(updateLoan).mockResolvedValue(apiError)
    renderWithProviders(
      <LoanForm
        accounts={accounts}
        today="2026-11-29"
        loan={loan({
          principalCents: 1000000,
          interestModel: "FIXED_INSTALLMENT",
          interestRatePercent: 2,
          interestRatePeriod: "MONTHLY",
          termMonths: 12,
        })}
      />
    )
    expect(input(es("loans.form.rate.label"))).toBeTruthy()
    expect(input(es("loans.form.term.label"))).toBeTruthy()
    expect(document.body.textContent).toMatch(
      /Cuota de Q\s?945\.60 durante 12 meses/
    )

    fireEvent.click(screen.getByRole("button", { name: es("common.save") }))
    await waitFor(() => expect(updateLoan).toHaveBeenCalled())
    expect(vi.mocked(updateLoan).mock.calls[0][0]).toBe("l1")
    await waitFor(() => expect(toast.error).toHaveBeenCalled())
    expect(push).not.toHaveBeenCalled()
  })
})

describe("LoanPayments", () => {
  const withPayment = loan({
    installmentCents: 30000,
    payments: [
      {
        id: "p1",
        amountCents: 25000,
        paymentDate: "2026-11-15",
        note: "Primer abono",
        account: null,
        createdAt: "",
        updatedAt: "",
      },
    ],
  })

  it("registra un abono con la cuota y la cuenta del préstamo por defecto", async () => {
    vi.mocked(createLoanPayment).mockResolvedValue(ok(withPayment))
    renderWithProviders(
      <LoanPayments loan={withPayment} accounts={accounts} today="2026-11-29" />
    )
    expect(document.body.textContent).toContain("Primer abono")

    fireEvent.click(
      screen.getByRole("button", { name: es("loans.payments.new") })
    )
    const dialog = await screen.findByRole("dialog")
    expect((input(es("loans.payments.amount")) as HTMLInputElement).value).toBe(
      "300"
    )
    fireEvent.click(
      dialog.querySelector("button[type=submit]") as HTMLButtonElement
    )
    await waitFor(() => expect(createLoanPayment).toHaveBeenCalled())
    expect(vi.mocked(createLoanPayment).mock.calls[0]).toEqual([
      "l1",
      {
        amount: 300,
        paymentDate: "2026-11-29",
        accountId: "acc-1",
        note: "",
      },
    ])
    await waitFor(() => expect(refresh).toHaveBeenCalled())
  })

  it("edita y elimina un abono", async () => {
    vi.mocked(updateLoanPayment).mockResolvedValue(apiError)
    vi.mocked(removeLoanPayment).mockResolvedValue(ok(undefined))
    renderWithProviders(
      <LoanPayments loan={withPayment} accounts={accounts} today="2026-11-29" />
    )

    fireEvent.click(
      screen.getByRole("button", { name: es("loans.payments.editTitle") })
    )
    const dialog = await screen.findByRole("dialog")
    expect((input(es("loans.payments.amount")) as HTMLInputElement).value).toBe(
      "250"
    )
    fireEvent.click(
      dialog.querySelector("button[type=submit]") as HTMLButtonElement
    )
    await waitFor(() =>
      expect(updateLoanPayment).toHaveBeenCalledWith(
        "l1",
        "p1",
        expect.objectContaining({ amount: 250, paymentDate: "2026-11-15" })
      )
    )
    await waitFor(() => expect(toast.error).toHaveBeenCalled())
    fireEvent.keyDown(dialog, { key: "Escape" })

    fireEvent.click(
      screen.getAllByRole("button", { name: es("loans.actions.delete") })[0]
    )
    await waitFor(() =>
      expect(removeLoanPayment).toHaveBeenCalledWith("l1", "p1")
    )
    expect(toast.success).toHaveBeenCalledWith(es("loans.toast.paymentDeleted"))
  })

  it("no ofrece registrar abonos en un préstamo saldado", () => {
    renderWithProviders(
      <LoanPayments
        loan={loan({ status: "PAID" })}
        accounts={accounts}
        today="2026-11-29"
      />
    )
    expect(
      screen.queryByRole("button", { name: es("loans.payments.new") })
    ).toBeNull()
    expect(screen.getByText(es("loans.payments.empty"))).toBeTruthy()
  })
})

describe("acciones de eliminar", () => {
  it("desde la fila: elimina y refresca; si falla, avisa", async () => {
    vi.mocked(removeLoan).mockResolvedValueOnce(ok(undefined))
    renderWithProviders(<LoansRowActions loan={loan()} />)
    expect(
      screen
        .getByText(es("loans.actions.edit"))
        .closest("a")
        ?.getAttribute("href")
    ).toBe("/dashboard/loans/l1/edit")
    fireEvent.click(
      screen.getByRole("button", { name: es("loans.actions.delete") })
    )
    await waitFor(() => expect(refresh).toHaveBeenCalled())

    vi.mocked(removeLoan).mockResolvedValueOnce(apiError)
    fireEvent.click(
      screen.getByRole("button", { name: es("loans.actions.delete") })
    )
    await waitFor(() => expect(toast.error).toHaveBeenCalled())
  })

  it("desde el detalle: elimina y vuelve a la lista", async () => {
    vi.mocked(removeLoan).mockResolvedValueOnce(ok(undefined))
    renderWithProviders(<DetailLoanActions loan={loan()} />)
    fireEvent.click(
      screen.getByRole("button", { name: es("loans.actions.delete") })
    )
    await waitFor(() => expect(push).toHaveBeenCalledWith("/dashboard/loans"))

    vi.mocked(removeLoan).mockResolvedValueOnce(apiError)
    fireEvent.click(
      screen.getByRole("button", { name: es("loans.actions.delete") })
    )
    await waitFor(() => expect(toast.error).toHaveBeenCalled())
  })

  it("notifyActionError usa el texto de respaldo si no hay error", () => {
    notifyActionError(undefined, "Respaldo", { push } as never)
    expect(toast.error).toHaveBeenCalled()
  })
})

describe("páginas de alta y edición", () => {
  it("el alta toma la dirección de la URL", async () => {
    renderWithProviders(
      await NewLoanPage({
        searchParams: Promise.resolve({ direction: "BORROWED" }),
      })
    )
    expect(screen.getByText(es("loans.newTitle"))).toBeTruthy()
    expect(
      screen.getAllByText(es("loans.direction.BORROWED")).length
    ).toBeGreaterThan(0)
  })

  it("la edición carga el préstamo o devuelve 404", async () => {
    vi.mocked(findLoan).mockResolvedValueOnce(ok(loan()))
    renderWithProviders(
      await EditLoanPage({ params: Promise.resolve({ id: "l1" }) })
    )
    expect(screen.getByText(es("loans.editTitle"))).toBeTruthy()
    expect(
      (input(es("loans.form.person.label")) as HTMLInputElement).value
    ).toBe("Persona A")

    vi.mocked(findLoan).mockResolvedValueOnce(apiError)
    await expect(
      EditLoanPage({ params: Promise.resolve({ id: "x" }) })
    ).rejects.toThrow("NEXT_NOT_FOUND")
  })
})

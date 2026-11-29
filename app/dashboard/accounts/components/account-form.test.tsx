import { afterEach, expect, it, vi } from "vitest"
import { cleanup, fireEvent, screen, waitFor } from "@testing-library/react"
import { renderWithProviders, es } from "@/test/table-test-utils"
import { AccountForm } from "./account-form"

afterEach(cleanup)

const props = { onSubmit: vi.fn(), backToHref: "/dashboard/accounts" }

it("asks for the current debt, limit and days on a credit card", async () => {
  const onSubmit = vi.fn()
  renderWithProviders(
    <AccountForm
      {...props}
      onSubmit={onSubmit}
      defaultValues={{
        name: "Visa",
        accountType: "CREDIT_CARD",
        creditLimit: 12000,
        statementDay: 25,
        paymentDueDay: 1,
      }}
    />
  )

  expect(
    screen.getByLabelText(es("accounts.form.currentDebt.label"))
  ).toBeTruthy()
  expect(
    screen.queryByLabelText(es("accounts.form.initialBalance.label"))
  ).toBeNull()
  expect(
    (
      screen.getByLabelText(
        es("accounts.form.creditLimit.label")
      ) as HTMLInputElement
    ).value
  ).toBe("12,000")
  expect(
    (
      screen.getByLabelText(
        es("accounts.form.statementDay.label")
      ) as HTMLInputElement
    ).value
  ).toBe("25")

  fireEvent.click(screen.getByRole("button", { name: es("common.save") }))
  await waitFor(() => expect(onSubmit).toHaveBeenCalled())
  expect(onSubmit.mock.calls[0][0]).toMatchObject({
    creditLimit: 12000,
    statementDay: 25,
    paymentDueDay: 1,
  })
})

it("hides the credit card fields on other account types", () => {
  renderWithProviders(
    <AccountForm
      {...props}
      defaultValues={{ name: "Bank", accountType: "BANK" }}
    />
  )

  expect(
    screen.getByLabelText(es("accounts.form.initialBalance.label"))
  ).toBeTruthy()
  expect(
    screen.queryByLabelText(es("accounts.form.creditLimit.label"))
  ).toBeNull()
  expect(
    screen.queryByLabelText(es("accounts.form.paymentDueDay.label"))
  ).toBeNull()
})

it("rejects a day outside 1–31", async () => {
  const onSubmit = vi.fn()
  renderWithProviders(
    <AccountForm
      {...props}
      onSubmit={onSubmit}
      defaultValues={{
        name: "Visa",
        accountType: "CREDIT_CARD",
        statementDay: 32,
      }}
    />
  )

  fireEvent.click(screen.getByRole("button", { name: es("common.save") }))
  expect(await screen.findByText("El día debe estar entre 1 y 31")).toBeTruthy()
  expect(onSubmit).not.toHaveBeenCalled()
})

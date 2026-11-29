import { beforeEach, describe, expect, it, vi } from "vitest"
import baseAxios from "@/app/actions/baseAxios"
import createAccount from "./create"
import updateAccount from "./update"
import findCreditCards from "./find-credit-cards"
import { creditCardPayload } from "./schema"

vi.mock("next/cache", () => ({ revalidatePath: vi.fn() }))
vi.mock("@/app/actions/baseAxios", () => ({
  default: { get: vi.fn(), post: vi.fn(), put: vi.fn() },
}))

const ok = { data: { data: { id: "a1", name: "Visa" } } }

beforeEach(() => {
  vi.mocked(baseAxios.post).mockResolvedValue(ok)
  vi.mocked(baseAxios.put).mockResolvedValue(ok)
})

describe("creditCardPayload", () => {
  it("converts the limit to cents and keeps the days on a credit card", () => {
    expect(
      creditCardPayload({
        name: "Visa",
        accountType: "CREDIT_CARD",
        creditLimit: 12000.5,
        statementDay: 25,
        paymentDueDay: 5,
      })
    ).toEqual({ creditLimitCents: 1200050, statementDay: 25, paymentDueDay: 5 })
  })

  it("sends null for empty fields so an edit clears them", () => {
    expect(
      creditCardPayload({ name: "Visa", accountType: "CREDIT_CARD" })
    ).toEqual({
      creditLimitCents: null,
      statementDay: null,
      paymentDueDay: null,
    })
  })

  it("sends null on any other account type", () => {
    expect(
      creditCardPayload({
        name: "Bank",
        accountType: "BANK",
        creditLimit: 100,
        statementDay: 3,
      })
    ).toEqual({
      creditLimitCents: null,
      statementDay: null,
      paymentDueDay: null,
    })
  })
})

describe("createAccount", () => {
  it("sends the current debt of a credit card as a negative balance", async () => {
    await createAccount({
      name: "Visa",
      accountType: "CREDIT_CARD",
      initialBalance: 2650,
      creditLimit: 12000,
      statementDay: 25,
      paymentDueDay: 1,
    })
    expect(baseAxios.post).toHaveBeenCalledWith("/accounts", {
      name: "Visa",
      accountType: "CREDIT_CARD",
      initialBalanceCents: -265000,
      creditLimitCents: 1200000,
      statementDay: 25,
      paymentDueDay: 1,
    })
  })

  it("keeps a positive balance on other account types", async () => {
    await createAccount({
      name: "Bank",
      accountType: "BANK",
      initialBalance: 10,
    })
    expect(baseAxios.post).toHaveBeenCalledWith(
      "/accounts",
      expect.objectContaining({ initialBalanceCents: 1000 })
    )
  })
})

it("updateAccount sends the credit card fields", async () => {
  await updateAccount("a1", {
    name: "Visa",
    accountType: "CREDIT_CARD",
    creditLimit: null,
    statementDay: 20,
  })
  expect(baseAxios.put).toHaveBeenCalledWith("/accounts/a1", {
    name: "Visa",
    accountType: "CREDIT_CARD",
    creditLimitCents: null,
    statementDay: 20,
    paymentDueDay: null,
  })
})

it("findCreditCards returns the list from the API", async () => {
  vi.mocked(baseAxios.get).mockResolvedValue({
    data: { data: [{ accountId: "a1" }] },
  })
  await expect(findCreditCards()).resolves.toEqual({
    status: "success",
    data: [{ accountId: "a1" }],
  })
  expect(baseAxios.get).toHaveBeenCalledWith("/accounts/credit-cards")
})

import { afterEach, expect, it, vi } from "vitest"
import { cleanup, render, screen } from "@testing-library/react"
import { findManyAccounts } from "@/app/actions/accounts"
import NewTransferPage from "./page"

vi.mock("@/app/actions/auth/getSession", () => ({
  default: async () => ({ preferredLanguage: "EN" }),
}))
vi.mock("@/app/actions/accounts", () => ({ findManyAccounts: vi.fn() }))
vi.mock("../components/new-transfer-form", () => ({
  NewTransferForm: ({
    defaultToAccountId,
  }: {
    defaultToAccountId?: string
  }) => <output>{defaultToAccountId ?? "none"}</output>,
}))

afterEach(cleanup)

const accounts = [{ id: "bank" }, { id: "card" }]

async function renderWith(toAccountId?: string) {
  vi.mocked(findManyAccounts).mockResolvedValue({
    status: "success",
    data: { data: accounts, meta: {} },
  } as never)
  render(
    await NewTransferPage({ searchParams: Promise.resolve({ toAccountId }) })
  )
  return screen.getByRole("status").textContent
}

it("preloads the destination account from toAccountId", async () => {
  expect(await renderWith("card")).toBe("card")
})

it("ignores an unknown toAccountId", async () => {
  expect(await renderWith("other")).toBe("none")
  cleanup()
  expect(await renderWith()).toBe("none")
})

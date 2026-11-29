import { AxiosError, AxiosHeaders } from "axios"
import { beforeEach, describe, expect, it, vi } from "vitest"
import baseAxios from "@/app/actions/baseAxios"
import {
  findBudgetTemplate,
  removeBudgetTemplate,
  saveBudgetTemplate,
  saveBudgetTemplateFromPeriod,
} from "."

vi.mock("@/app/actions/auth/getSession", () => ({
  default: async () => ({ preferredLanguage: "ES" }),
}))
vi.mock("next/headers", () => ({
  cookies: async () => ({
    get: () => undefined,
    set: vi.fn(),
    delete: vi.fn(),
  }),
}))
vi.mock("next/cache", () => ({ revalidatePath: vi.fn() }))
vi.mock("next/navigation", () => ({ redirect: vi.fn() }))
vi.mock("@/app/actions/baseAxios", () => ({
  default: { get: vi.fn(), put: vi.fn(), post: vi.fn(), delete: vi.fn() },
}))

const apiError = (status: number) =>
  new AxiosError("Request failed", "ERR_BAD_REQUEST", undefined, undefined, {
    status,
    statusText: "",
    headers: {},
    config: { headers: new AxiosHeaders() },
    data: { code: "BAD_REQUEST", message: "" },
  })
const template = { id: "tpl", initialSavingCents: null, items: [] }
const detail = { data: { data: template } }

beforeEach(() => vi.clearAllMocks())

describe("budget-template actions", () => {
  it("devuelve null cuando el usuario no tiene plantilla", async () => {
    vi.mocked(baseAxios.get).mockRejectedValueOnce(apiError(404))
    expect(await findBudgetTemplate()).toEqual({
      status: "success",
      data: null,
    })
    vi.mocked(baseAxios.get).mockRejectedValueOnce(apiError(500))
    expect((await findBudgetTemplate()).status).toBe("error")
    vi.mocked(baseAxios.get).mockResolvedValueOnce(detail)
    expect(await findBudgetTemplate()).toEqual({
      status: "success",
      data: template,
    })
  })

  it("envía la plantilla en centavos y el periodo a guardar", async () => {
    vi.mocked(baseAxios.put).mockResolvedValueOnce(detail)
    await saveBudgetTemplate({
      initialSaving: 500,
      items: [{ categoryId: "food", amount: 2000 }],
    })
    expect(baseAxios.put).toHaveBeenCalledWith("/budget-template", {
      initialSavingCents: 50000,
      items: [{ categoryId: "food", budgetedCents: 200000 }],
    })
    vi.mocked(baseAxios.post).mockRejectedValueOnce(apiError(400))
    expect((await saveBudgetTemplateFromPeriod("p1")).status).toBe("error")
    expect(baseAxios.post).toHaveBeenCalledWith(
      "/budget-template/from-period/p1"
    )
  })

  it("elimina la plantilla", async () => {
    vi.mocked(baseAxios.delete).mockResolvedValueOnce({})
    expect((await removeBudgetTemplate()).status).toBe("success")
    vi.mocked(baseAxios.delete).mockRejectedValueOnce(apiError(404))
    expect((await removeBudgetTemplate()).status).toBe("error")
  })
})

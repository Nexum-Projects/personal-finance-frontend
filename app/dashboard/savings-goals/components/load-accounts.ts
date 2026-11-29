import { findManyAccounts } from "@/app/actions/accounts"

export async function loadAccounts() {
  const result = await findManyAccounts({
    page: 1,
    limit: 100,
    pagination: false,
  })
  return result.status === "success" ? result.data.data : []
}

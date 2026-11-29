import { findManyAccounts } from "@/app/actions/accounts"
import getSessionPreferences from "@/app/actions/auth/get-session-preferences"
import { timeZoneToIana } from "@/utils/user-preferences"

/** Cuentas para el selector y la fecha de hoy en la zona horaria del usuario. */
export async function loadLoanFormData() {
  const [accountsResult, preferences] = await Promise.all([
    findManyAccounts({ page: 1, limit: 100, pagination: false }),
    getSessionPreferences(),
  ])
  const today = new Intl.DateTimeFormat("en-CA", {
    timeZone: timeZoneToIana(preferences.timeZone),
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(new Date())
  return {
    accounts:
      accountsResult.status === "success" ? accountsResult.data.data : [],
    today,
  }
}

import getCurrentUser from "@/app/actions/users/get-current-user"
import { getServerI18n } from "@/utils/i18n/server"
import type { ErrorResponse } from "../types"

/** Error response when the session user is not SYSADMIN, otherwise null. */
export async function forbiddenUnlessSysadmin(): Promise<ErrorResponse | null> {
  const [{ t }, me] = await Promise.all([getServerI18n(), getCurrentUser()])
  if (me?.role === "SYSADMIN") return null
  return {
    status: "error",
    errors: [
      {
        title: t("admin.error.forbidden.title"),
        message: t("admin.error.forbidden.message"),
      },
    ],
  }
}

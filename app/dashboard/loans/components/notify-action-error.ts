import type { useRouter } from "next/navigation"
import { toast } from "sonner"
import { handleAuthError } from "@/utils/helpers/handle-auth-error"
import { parseApiError } from "@/utils/helpers/parse-api-error"

/** Toast con el error humanizado del API; redirige si la sesión expiró. */
export function notifyActionError(
  error: unknown,
  fallback: string,
  router: ReturnType<typeof useRouter>
) {
  if (handleAuthError(error, router)) return
  const humanized = parseApiError(error || fallback)
  toast.error(humanized.title, { description: humanized.description })
}

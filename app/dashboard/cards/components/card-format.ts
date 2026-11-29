import type { CreditCardSummary } from "@/app/actions/accounts"
import type { I18nKey } from "@/utils/i18n/messages"
import { formatDateOnly } from "@/utils/helpers/format-date-only"

export type Translate = (
  key: I18nKey,
  vars?: Record<string, string | number>
) => string

/** «1 dic · en 3 días»; `null` si la tarjeta no tiene día de pago. */
export function formatPaymentWhen(
  card: CreditCardSummary,
  locale: string,
  t: Translate
): string | null {
  if (!card.nextPaymentDate || card.daysUntilPayment === null) return null
  const date = formatDateOnly(card.nextPaymentDate, locale)
  if (card.daysUntilPayment === 0) return t("cards.today", { date })
  if (card.daysUntilPayment === 1) return t("cards.tomorrow", { date })
  return t("cards.inDays", { date, days: card.daysUntilPayment })
}

/** «Pago 1 dic · 22 % del límite», o «Sin deuda». */
export function formatCardLine(
  card: CreditCardSummary,
  locale: string,
  t: Translate
): string {
  const parts: string[] = []
  if (card.nextPaymentDate) {
    parts.push(
      t("cards.overview.payment", {
        date: formatDateOnly(card.nextPaymentDate, locale),
      })
    )
  }
  if (card.debtCents === 0) {
    parts.push(t("cards.overview.noDebt"))
  } else if (card.usagePercent !== null) {
    parts.push(
      t("cards.overview.usage", { percent: Math.round(card.usagePercent) })
    )
  }
  return parts.join(" · ")
}

/** Ancho de la barra de uso, acotado a 0–100. */
export function usageWidth(card: CreditCardSummary): number {
  return Math.min(100, Math.max(0, card.usagePercent ?? 0))
}

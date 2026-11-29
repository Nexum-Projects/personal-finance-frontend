"use client"

import Link from "next/link"
import { CreditCard } from "lucide-react"
import type { CreditCardSummary } from "@/app/actions/accounts"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { useI18n } from "@/components/i18n/i18n-provider"
import { useUserPreferences } from "@/components/preferences/user-preferences-provider"
import { formatAmount } from "@/utils/helpers/format-amount"
import {
  formatCardLine,
  formatPaymentWhen,
  usageWidth,
} from "../cards/components/card-format"

type Props = Readonly<{
  cards: CreditCardSummary[]
}>

const ICON = (
  <span className="grid h-9 w-9 flex-none place-items-center rounded-lg bg-primary/15 text-primary">
    <CreditCard className="h-4 w-4" aria-hidden="true" />
  </span>
)

/** «Próximos pagos» y «Tarjetas» del Inicio; no muestra nada sin tarjetas. */
export function CreditCardsOverview({ cards }: Props) {
  const { t } = useI18n()
  const { preferredCurrency, locale } = useUserPreferences()

  if (cards.length === 0) return null

  const money = (cents: number) => formatAmount(cents, preferredCurrency)
  const upcoming = cards
    .filter((card) => (card.paymentDueCents ?? 0) > 0 && card.nextPaymentDate)
    .sort((a, b) =>
      (a.nextPaymentDate ?? "").localeCompare(b.nextPaymentDate ?? "")
    )
  const limited = cards.filter((card) => card.availableCents !== null)
  const totalAvailable = limited.reduce(
    (sum, card) => sum + (card.availableCents ?? 0),
    0
  )

  return (
    <div className="grid gap-4 md:grid-cols-2">
      <Card>
        <CardHeader>
          <CardTitle>{t("cards.upcoming.title")}</CardTitle>
        </CardHeader>
        <CardContent>
          {upcoming.length === 0 ? (
            <p className="text-sm text-muted-foreground">
              {t("cards.upcoming.empty")}
            </p>
          ) : (
            <ul className="space-y-3">
              {upcoming.map((card) => (
                <li key={card.accountId} className="flex items-center gap-3">
                  {ICON}
                  <span className="min-w-0 flex-1">
                    <span className="block truncate font-medium">
                      {t("cards.upcoming.item", { name: card.name })}
                    </span>
                    <span className="block text-xs text-muted-foreground">
                      {formatPaymentWhen(card, locale, t)}
                    </span>
                  </span>
                  <span className="font-semibold">
                    {money(card.paymentDueCents ?? 0)}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="flex flex-row items-center justify-between space-y-0">
          <CardTitle>
            <Link href="/dashboard/cards" className="hover:underline">
              {t("cards.title")}
            </Link>
          </CardTitle>
          {limited.length > 0 && (
            <span className="text-sm text-muted-foreground">
              {t("cards.overview.available", { amount: money(totalAvailable) })}
            </span>
          )}
        </CardHeader>
        <CardContent>
          <ul className="space-y-3">
            {cards.map((card) => (
              <li key={card.accountId} className="flex items-center gap-3">
                {ICON}
                <span className="min-w-0 flex-1">
                  <span className="block truncate font-medium">
                    {card.name}
                  </span>
                  <span className="block text-xs text-muted-foreground">
                    {formatCardLine(card, locale, t)}
                  </span>
                  {card.usagePercent !== null && (
                    <span className="mt-1 block h-1.5 overflow-hidden rounded-full bg-muted">
                      <span
                        className="block h-full rounded-full bg-primary"
                        style={{ width: `${usageWidth(card)}%` }}
                      />
                    </span>
                  )}
                </span>
                <span className="font-semibold">{money(card.debtCents)}</span>
              </li>
            ))}
          </ul>
        </CardContent>
      </Card>
    </div>
  )
}

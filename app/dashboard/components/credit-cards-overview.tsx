"use client"

import Link from "next/link"
import { CreditCard, HandCoins } from "lucide-react"
import type { CreditCardSummary } from "@/app/actions/accounts"
import type { Loan } from "@/app/actions/loans"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { useI18n } from "@/components/i18n/i18n-provider"
import { useUserPreferences } from "@/components/preferences/user-preferences-provider"
import { formatAmount } from "@/utils/helpers/format-amount"
import { formatDateOnly } from "@/utils/helpers/format-date-only"
import {
  formatCardLine,
  formatPaymentWhen,
  usageWidth,
} from "../cards/components/card-format"
import {
  daysUntil,
  nextAmountCents,
  upcomingLoans,
} from "../loans/components/loan-format"

type Props = Readonly<{
  cards: CreditCardSummary[]
  loans?: Loan[]
}>

const icon = (Icon: typeof CreditCard) => (
  <span className="grid h-9 w-9 flex-none place-items-center rounded-lg bg-primary/15 text-primary">
    <Icon className="h-4 w-4" aria-hidden="true" />
  </span>
)
const ICON = icon(CreditCard)

type Upcoming = {
  key: string
  date: string
  title: string
  when: string | null
  amountCents: number
  icon: ReturnType<typeof icon>
}

/**
 * «Próximos pagos» (tarjetas y préstamos, por fecha) y «Tarjetas» del Inicio.
 * No muestra nada si no hay tarjetas ni préstamos con fecha.
 */
export function CreditCardsOverview({ cards, loans = [] }: Props) {
  const { t } = useI18n()
  const { preferredCurrency, locale, timeZoneIana } = useUserPreferences()
  const pendingLoans = upcomingLoans(loans)

  if (cards.length === 0 && pendingLoans.length === 0) return null

  const money = (cents: number) => formatAmount(cents, preferredCurrency)
  const today = new Intl.DateTimeFormat("en-CA", {
    timeZone: timeZoneIana,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(new Date())
  const loanWhen = (isoDate: string) => {
    const date = formatDateOnly(isoDate, locale)
    const days = daysUntil(isoDate, today)
    if (days < 0) return t("loans.upcoming.overdue", { date })
    if (days === 0) return t("cards.today", { date })
    if (days === 1) return t("cards.tomorrow", { date })
    return t("cards.inDays", { date, days })
  }
  const upcoming: Upcoming[] = [
    ...cards
      .filter((card) => (card.paymentDueCents ?? 0) > 0 && card.nextPaymentDate)
      .map((card) => ({
        key: `card-${card.accountId}`,
        date: card.nextPaymentDate ?? "",
        title: t("cards.upcoming.item", { name: card.name }),
        when: formatPaymentWhen(card, locale, t),
        amountCents: card.paymentDueCents ?? 0,
        icon: ICON,
      })),
    ...pendingLoans.map((loan) => ({
      key: `loan-${loan.id}`,
      date: loan.nextDueDate ?? "",
      title: t(
        loan.direction === "LENT"
          ? "loans.upcoming.collect"
          : "loans.upcoming.pay",
        { name: loan.personName }
      ),
      when: loanWhen(loan.nextDueDate ?? today),
      amountCents: nextAmountCents(loan),
      icon: icon(HandCoins),
    })),
  ].sort((a, b) => a.date.localeCompare(b.date))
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
              {upcoming.map((item) => (
                <li key={item.key} className="flex items-center gap-3">
                  {item.icon}
                  <span className="min-w-0 flex-1">
                    <span className="block truncate font-medium">
                      {item.title}
                    </span>
                    <span className="block text-xs text-muted-foreground">
                      {item.when}
                    </span>
                  </span>
                  <span className="font-semibold">
                    {money(item.amountCents)}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </CardContent>
      </Card>

      {cards.length > 0 && (
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0">
            <CardTitle>
              <Link href="/dashboard/cards" className="hover:underline">
                {t("cards.title")}
              </Link>
            </CardTitle>
            {limited.length > 0 && (
              <span className="text-sm text-muted-foreground">
                {t("cards.overview.available", {
                  amount: money(totalAvailable),
                })}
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
      )}
    </div>
  )
}

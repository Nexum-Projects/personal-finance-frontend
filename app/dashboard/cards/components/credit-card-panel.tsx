import Link from "next/link"
import { ArrowLeftRight, List } from "lucide-react"
import type { CreditCardSummary } from "@/app/actions/accounts"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { formatAmount } from "@/utils/helpers/format-amount"
import { cn } from "@/lib/utils"
import { formatPaymentWhen, usageWidth, type Translate } from "./card-format"

type Props = Readonly<{
  card: CreditCardSummary
  currency: string
  locale: string
  t: Translate
}>

export function CreditCardPanel({ card, currency, locale, t }: Props) {
  const money = (cents: number | null) =>
    cents === null ? t("cards.notSet") : formatAmount(cents, currency)
  const paymentWhen = formatPaymentWhen(card, locale, t)
  const width = usageWidth(card)

  const tiles = [
    {
      label: t("cards.statement"),
      value:
        card.statementDay === null
          ? t("cards.notSet")
          : t("cards.statementDay", { day: card.statementDay }),
    },
    { label: t("cards.payment"), value: paymentWhen ?? t("cards.notSet") },
    {
      label: t("cards.spentSinceStatement"),
      value: money(card.spentSinceStatementCents),
    },
    { label: t("cards.paymentDue"), value: money(card.paymentDueCents) },
  ]

  return (
    <article aria-label={card.name} className="space-y-4">
      <div className="rounded-2xl bg-foreground p-5 text-background shadow-sm">
        <p className="text-lg font-semibold">{card.name}</p>
        <dl className="mt-6 grid grid-cols-3 gap-3 text-sm">
          <div>
            <dt className="opacity-75">{t("cards.debt")}</dt>
            <dd className="font-semibold">{money(card.debtCents)}</dd>
          </div>
          <div>
            <dt className="opacity-75">{t("cards.available")}</dt>
            <dd className="font-semibold">
              {card.availableCents === null
                ? t("cards.noLimit")
                : money(card.availableCents)}
            </dd>
          </div>
          <div>
            <dt className="opacity-75">{t("cards.limit")}</dt>
            <dd className="font-semibold">
              {card.creditLimitCents === null
                ? t("cards.noLimit")
                : money(card.creditLimitCents)}
            </dd>
          </div>
        </dl>
      </div>

      {card.usagePercent !== null && (
        <div>
          <div className="flex items-center justify-between text-sm">
            <span className="text-muted-foreground">{t("cards.usage")}</span>
            <b>{Math.round(card.usagePercent)} %</b>
          </div>
          <div className="mt-2 h-2 overflow-hidden rounded-full bg-muted">
            <div
              className={cn(
                "h-full rounded-full",
                width >= 80 ? "bg-destructive" : "bg-primary"
              )}
              style={{ width: `${width}%` }}
            />
          </div>
        </div>
      )}

      <Card>
        <CardContent className="p-4">
          <dl className="grid grid-cols-2 gap-4 text-sm">
            {tiles.map((tile) => (
              <div key={tile.label}>
                <dt className="text-muted-foreground">{tile.label}</dt>
                <dd className="font-semibold">{tile.value}</dd>
              </div>
            ))}
          </dl>
        </CardContent>
      </Card>

      <div className="flex flex-wrap gap-3">
        <Button asChild>
          <Link href={`/dashboard/transfers/new?toAccountId=${card.accountId}`}>
            <ArrowLeftRight className="mr-2 h-4 w-4" aria-hidden="true" />
            {t("cards.registerPayment")}
          </Link>
        </Button>
        <Button asChild variant="outline">
          <Link href={`/dashboard/transactions?accountId=${card.accountId}`}>
            <List className="mr-2 h-4 w-4" aria-hidden="true" />
            {t("cards.movements")}
          </Link>
        </Button>
      </div>
    </article>
  )
}

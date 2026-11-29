import Link from "next/link"
import { CreditCard, Plus } from "lucide-react"
import { findCreditCards } from "@/app/actions/accounts"
import getSessionPreferences from "@/app/actions/auth/get-session-preferences"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { getServerI18n } from "@/utils/i18n/server"
import { languageToLocale } from "@/utils/user-preferences"
import { CreditCardPanel } from "./components/credit-card-panel"

const NEW_ACCOUNT_HREF = "/dashboard/accounts/new"

export default async function CardsPage() {
  const [{ t, language }, preferences, result] = await Promise.all([
    getServerI18n(),
    getSessionPreferences(),
    findCreditCards(),
  ])
  const locale = languageToLocale(language)

  let content
  if (result.status === "error") {
    content = (
      <Card>
        <CardContent className="p-6">
          <p className="text-destructive">
            {result.errors[0]?.message || t("cards.errorLoad")}
          </p>
        </CardContent>
      </Card>
    )
  } else if (result.data.length === 0) {
    content = (
      <Card>
        <CardContent className="flex flex-col items-start gap-3 p-6">
          <CreditCard
            className="h-6 w-6 text-muted-foreground"
            aria-hidden="true"
          />
          <p className="font-semibold">{t("cards.empty.title")}</p>
          <p className="text-sm text-muted-foreground">
            {t("cards.empty.desc")}
          </p>
          <Button asChild variant="outline">
            <Link href={NEW_ACCOUNT_HREF}>{t("cards.new")}</Link>
          </Button>
        </CardContent>
      </Card>
    )
  } else {
    content = (
      <div className="grid gap-8 lg:grid-cols-2">
        {result.data.map((card) => (
          <CreditCardPanel
            key={card.accountId}
            card={card}
            currency={preferences.preferredCurrency}
            locale={locale}
            t={t}
          />
        ))}
      </div>
    )
  }

  return (
    <div className="p-4 md:p-8">
      <div className="mx-auto max-w-7xl">
        <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-[1.625rem] font-semibold tracking-[-0.01em] text-foreground">
              {t("cards.title")}
            </h1>
            <p className="mt-1 text-muted-foreground">{t("cards.subtitle")}</p>
          </div>
          <Button asChild>
            <Link href={NEW_ACCOUNT_HREF}>
              <Plus className="mr-2 h-4 w-4" />
              {t("cards.new")}
            </Link>
          </Button>
        </div>
        {content}
      </div>
    </div>
  )
}

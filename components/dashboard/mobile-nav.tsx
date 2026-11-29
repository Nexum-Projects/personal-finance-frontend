"use client"

import type { Ref } from "react"
import Link from "next/link"
import { usePathname } from "next/navigation"
import { House, List, MoreHorizontal, Plus, Wallet } from "lucide-react"
import { useI18n } from "@/components/i18n/i18n-provider"
import type { I18nKey } from "@/utils/i18n/messages"
import { cn } from "@/lib/utils"

const items = [
  { nameKey: "nav.dashboard", href: "/dashboard", icon: House },
  { nameKey: "nav.transactions", href: "/dashboard/transactions", icon: List },
  { nameKey: "nav.accounts", href: "/dashboard/accounts", icon: Wallet },
] as const

const DEFAULT_CREATE = {
  href: "/dashboard/transactions/expenses/new",
  labelKey: "transactions.actions.newExpense",
} as const

const SECTION_CREATE: ReadonlyArray<{
  prefix: string
  href: string
  labelKey: I18nKey
}> = [
  {
    prefix: "/dashboard/transactions/income",
    href: "/dashboard/transactions/income/new",
    labelKey: "transactions.actions.newIncome",
  },
  { prefix: "/dashboard/transactions", ...DEFAULT_CREATE },
  {
    prefix: "/dashboard/transfers",
    href: "/dashboard/transfers/new",
    labelKey: "transfers.actions.new",
  },
  {
    prefix: "/dashboard/accounts",
    href: "/dashboard/accounts/new",
    labelKey: "accounts.new",
  },
  {
    prefix: "/dashboard/cards",
    href: "/dashboard/accounts/new",
    labelKey: "cards.new",
  },
  {
    prefix: "/dashboard/loans",
    href: "/dashboard/loans/new",
    labelKey: "loans.new",
  },
  {
    prefix: "/dashboard/savings-goals",
    href: "/dashboard/savings-goals/new",
    labelKey: "savingsGoals.new",
  },
  {
    prefix: "/dashboard/categories",
    href: "/dashboard/categories/new",
    labelKey: "categories.new",
  },
]

/** Alta de la sección actual; `null` dentro de un formulario de alta o edición. */
export function quickCreateFor(
  pathname: string
): { href: string; labelKey: I18nKey } | null {
  if (/\/(new|edit)$/.test(pathname)) return null
  if (pathname === "/dashboard/monthly-periods") {
    return {
      href: "/dashboard/monthly-periods/new",
      labelKey: "monthlyPeriods.actions.new",
    }
  }
  return (
    SECTION_CREATE.find(({ prefix }) => pathname.startsWith(prefix)) ??
    DEFAULT_CREATE
  )
}

type MobileNavProps = Readonly<{
  menuOpen: boolean
  onMenuToggle: () => void
  menuButtonRef: Ref<HTMLButtonElement>
}>

export function MobileNav({
  menuOpen,
  onMenuToggle,
  menuButtonRef,
}: MobileNavProps) {
  const pathname = usePathname() ?? ""
  const { t } = useI18n()
  const create = quickCreateFor(pathname)
  const itemClass =
    "inline-flex min-h-11 min-w-11 flex-none items-center justify-center gap-1.5 rounded-full px-3 text-sm font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"

  return (
    <nav
      aria-label={t("nav.main")}
      className="fixed inset-x-0 bottom-0 z-30 flex items-center justify-between gap-3 bg-gradient-to-t from-background from-40% to-transparent px-4 pb-[max(1rem,env(safe-area-inset-bottom))] pt-3 lg:hidden"
    >
      <div className="flex min-w-0 gap-1 rounded-full border bg-secondary p-1">
        {items.map(({ nameKey, href, icon: Icon }) => {
          const active =
            href === "/dashboard"
              ? pathname === href
              : pathname.startsWith(href)
          return (
            <Link
              key={href}
              href={href}
              aria-current={active ? "page" : undefined}
              className={cn(
                itemClass,
                active
                  ? "min-w-0 flex-initial bg-card text-foreground shadow-sm"
                  : "text-muted-foreground hover:text-foreground"
              )}
            >
              <Icon className="h-[18px] w-[18px] shrink-0" aria-hidden="true" />
              <span className={active ? "truncate" : "sr-only"}>
                {t(nameKey)}
              </span>
            </Link>
          )
        })}
        <button
          ref={menuButtonRef}
          type="button"
          aria-label={t("nav.menu")}
          aria-expanded={menuOpen}
          aria-controls="dashboard-sidebar"
          onClick={onMenuToggle}
          className={cn(
            itemClass,
            "text-muted-foreground hover:text-foreground"
          )}
        >
          <MoreHorizontal className="h-[18px] w-[18px]" aria-hidden="true" />
        </button>
      </div>
      {create && (
        <Link
          href={create.href}
          aria-label={t(create.labelKey)}
          title={t(create.labelKey)}
          className="grid h-[52px] w-[52px] flex-none place-items-center rounded-2xl bg-primary text-primary-foreground transition-colors hover:bg-primary/85 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
        >
          <Plus className="h-[22px] w-[22px]" aria-hidden="true" />
        </Link>
      )}
    </nav>
  )
}

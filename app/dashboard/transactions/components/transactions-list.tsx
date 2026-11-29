"use client"

import type { ReactNode } from "react"
import { Button } from "@/components/ui/button"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { InitialAvatar } from "@/components/display/list-avatar"
import { useI18n } from "@/components/i18n/i18n-provider"
import { useUserPreferences } from "@/components/preferences/user-preferences-provider"
import { cn } from "@/lib/utils"
import type { Transaction } from "@/app/actions/transactions/types"
import { formatAmount } from "@/utils/helpers/format-amount"
import {
  formatDateOnly,
  formatTransactionDateAsIs,
} from "@/utils/helpers/format-date-only"

type SortField = "amountCents" | "transactionDate"

type Props = Readonly<{
  transactions: Transaction[]
  dateLabel: string
  onSort: (field: SortField) => void
  sortIcon: (field: SortField) => ReactNode
  renderActions: (transaction: Transaction) => ReactNode
}>

const signedCents = (transaction: Transaction) =>
  transaction.category.categoryType === "INCOME"
    ? transaction.amountCents
    : -transaction.amountCents

function signOf(cents: number) {
  if (cents > 0) return "+"
  if (cents < 0) return "−"
  return ""
}

/** Agrupa filas consecutivas del mismo día: respeta el orden elegido en la tabla. */
function groupByDay(transactions: Transaction[]) {
  const groups: { day: string; rows: Transaction[] }[] = []
  for (const transaction of transactions) {
    const day = transaction.transactionDate.slice(0, 10)
    const last = groups.at(-1)
    if (last?.day === day) last.rows.push(transaction)
    else groups.push({ day, rows: [transaction] })
  }
  return groups
}

/** Filas-tarjeta en escritorio; en móvil, lista agrupada por día con su total. */
export function TransactionsList({
  transactions,
  dateLabel,
  onSort,
  sortIcon,
  renderActions,
}: Props) {
  const { t } = useI18n()
  const { preferredCurrency, locale } = useUserPreferences()
  const signed = (cents: number) =>
    `${signOf(cents)}${formatAmount(Math.abs(cents), preferredCurrency)}`
  const amountClass = (cents: number) =>
    cents > 0 ? "text-success" : "text-destructive"
  const typeLabel = (transaction: Transaction) =>
    transaction.category.categoryType === "INCOME"
      ? t("transactions.type.income")
      : t("transactions.type.expense")

  if (transactions.length === 0) {
    return (
      <p className="rounded-2xl border bg-card px-4 py-10 text-center text-muted-foreground">
        {t("transactions.table.empty")}
      </p>
    )
  }

  return (
    <>
      <div className="hidden md:block">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>{t("transactions.table.description")}</TableHead>
              <TableHead>{t("transactions.table.category")}</TableHead>
              <TableHead>{t("transactions.table.account")}</TableHead>
              <TableHead>
                <Button
                  variant="ghost"
                  size="sm"
                  className="-ml-3 h-8"
                  onClick={() => onSort("transactionDate")}
                >
                  {dateLabel}
                  {sortIcon("transactionDate")}
                </Button>
              </TableHead>
              <TableHead className="text-right">
                <Button
                  variant="ghost"
                  size="sm"
                  className="-mr-3 h-8"
                  onClick={() => onSort("amountCents")}
                >
                  {t("transactions.table.amount")}
                  {sortIcon("amountCents")}
                </Button>
              </TableHead>
              <TableHead className="w-14">
                <span className="sr-only">
                  {t("transactions.table.actions")}
                </span>
              </TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {transactions.map((transaction) => {
              const cents = signedCents(transaction)
              return (
                <TableRow key={transaction.id}>
                  <TableCell>
                    <span className="flex items-center gap-3">
                      <InitialAvatar
                        name={transaction.category.name}
                        className="h-9 w-9"
                      />
                      <span className="font-medium">
                        {transaction.description}
                      </span>
                    </span>
                  </TableCell>
                  <TableCell>{transaction.category.name}</TableCell>
                  <TableCell className="text-muted-foreground">
                    {transaction.account.name}
                  </TableCell>
                  <TableCell className="whitespace-nowrap text-muted-foreground">
                    {formatTransactionDateAsIs(transaction.transactionDate)}
                  </TableCell>
                  <TableCell
                    className={cn(
                      "whitespace-nowrap text-right font-semibold tabular-nums",
                      amountClass(cents)
                    )}
                  >
                    {signed(cents)}
                    <span className="sr-only"> ({typeLabel(transaction)})</span>
                  </TableCell>
                  <TableCell className="text-center">
                    {renderActions(transaction)}
                  </TableCell>
                </TableRow>
              )
            })}
          </TableBody>
        </Table>
      </div>

      <div className="space-y-2 md:hidden">
        {groupByDay(transactions).map(({ day, rows }, index) => {
          const total = rows.reduce((sum, row) => sum + signedCents(row), 0)
          return (
            <section
              key={`${day}-${index}`}
              aria-label={formatDateOnly(day, locale)}
            >
              <div className="flex justify-between pt-1.5 text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                <span>{formatDateOnly(day, locale)}</span>
                <span className="tabular-nums">{signed(total)}</span>
              </div>
              <ul>
                {rows.map((transaction) => {
                  const cents = signedCents(transaction)
                  return (
                    <li
                      key={transaction.id}
                      className="grid grid-cols-[auto_minmax(0,1fr)_auto_auto] items-center gap-3 border-b border-dashed py-3 last:border-b-0"
                    >
                      <InitialAvatar name={transaction.category.name} />
                      <span className="min-w-0">
                        <span className="block truncate font-medium">
                          {transaction.description}
                        </span>
                        <span className="block truncate text-xs text-muted-foreground">
                          {transaction.category.name} ·{" "}
                          {transaction.account.name}
                        </span>
                      </span>
                      <span
                        className={cn(
                          "whitespace-nowrap text-right font-semibold tabular-nums",
                          amountClass(cents)
                        )}
                      >
                        {signed(cents)}
                        <span className="sr-only">
                          {" "}
                          ({typeLabel(transaction)})
                        </span>
                      </span>
                      {renderActions(transaction)}
                    </li>
                  )
                })}
              </ul>
            </section>
          )
        })}
      </div>
    </>
  )
}

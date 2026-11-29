"use client"

import Link from "next/link"
import { HandCoins } from "lucide-react"
import type { Loan, LoanDirection, LoanStatus } from "@/app/actions/loans"
import { SearchInput } from "@/components/display/search-input"
import { TablePagination } from "@/components/display/table-pagination"
import { useI18n } from "@/components/i18n/i18n-provider"
import { useUserPreferences } from "@/components/preferences/user-preferences-provider"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { useTableSearchParams } from "@/hooks/use-table-search-params"
import { cn } from "@/lib/utils"
import { formatAmount } from "@/utils/helpers/format-amount"
import { formatDateOnlyShort } from "@/utils/helpers/format-date-only"
import { STATUS_CLASS } from "./loan-format"
import { LoansRowActions } from "./loans-row-actions"

const DIRECTIONS: LoanDirection[] = ["LENT", "BORROWED"]
const STATUSES: LoanStatus[] = ["OPEN", "OVERDUE", "PAID"]
const ALL = "ALL"

type Props = Readonly<{
  loans: Loan[]
  direction: LoanDirection
  status?: LoanStatus
  meta: {
    page: number
    limit: number
    totalObjects: number
    totalPages: number
  }
}>

export function LoanStatusBadge({ status }: Readonly<{ status: LoanStatus }>) {
  const { t } = useI18n()
  return (
    <span
      className={cn(
        "inline-flex w-fit rounded-full px-2.5 py-0.5 text-xs font-medium",
        STATUS_CLASS[status]
      )}
    >
      {t(`loans.status.${status}`)}
    </span>
  )
}

export function LoanIcon({ className }: Readonly<{ className?: string }>) {
  return (
    <span
      className={cn(
        "grid h-9 w-9 flex-none place-items-center rounded-lg bg-primary/15 text-primary",
        className
      )}
    >
      <HandCoins className="h-4 w-4" aria-hidden="true" />
    </span>
  )
}

export function LoansTable({ loans, direction, status, meta }: Props) {
  const { t } = useI18n()
  const { preferredCurrency, timeZoneIana } = useUserPreferences()
  const {
    isPending,
    currentPage,
    search,
    handleSearch,
    handlePageChange,
    updateSearchParams,
  } = useTableSearchParams("/dashboard/loans", { defaultOrderBy: "" })
  const money = (cents: number) => formatAmount(cents, preferredCurrency)
  const date = (value: string | null) =>
    value ? formatDateOnlyShort(value, timeZoneIana) : t("loans.detail.none")

  return (
    <div className="space-y-4">
      <div
        role="tablist"
        aria-label={t("loans.title")}
        className="inline-flex rounded-full bg-muted p-1"
      >
        {DIRECTIONS.map((value) => (
          <button
            key={value}
            type="button"
            role="tab"
            aria-selected={value === direction}
            onClick={() => updateSearchParams({ direction: value })}
            className={cn(
              "rounded-full px-4 py-1.5 text-sm font-medium transition-colors",
              value === direction
                ? "bg-background text-foreground shadow-sm"
                : "text-muted-foreground hover:text-foreground"
            )}
          >
            {t(`loans.direction.${value}`)}
          </button>
        ))}
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <SearchInput
          placeholder={t("loans.search.placeholder")}
          value={search}
          onChange={(e) => handleSearch(e.target.value)}
        />
        <Select
          value={status ?? ALL}
          onValueChange={(value) =>
            updateSearchParams({ status: value === ALL ? null : value })
          }
        >
          <SelectTrigger
            className="w-full sm:w-48"
            aria-label={t("loans.table.status")}
          >
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value={ALL}>{t("loans.filter.allStatuses")}</SelectItem>
            {STATUSES.map((value) => (
              <SelectItem key={value} value={value}>
                {t(`loans.status.${value}`)}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      {loans.length === 0 ? (
        <p className="rounded-2xl border bg-card px-4 py-10 text-center text-muted-foreground">
          {t("loans.table.empty")}
        </p>
      ) : (
        <>
          <div className="hidden md:block">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>{t("loans.table.person")}</TableHead>
                  <TableHead>{t("loans.table.date")}</TableHead>
                  <TableHead>{t("loans.table.nextDue")}</TableHead>
                  <TableHead>{t("loans.table.status")}</TableHead>
                  <TableHead className="text-right">
                    {t("loans.table.pending")}
                  </TableHead>
                  <TableHead className="w-14">
                    <span className="sr-only">{t("loans.table.actions")}</span>
                  </TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {loans.map((loan) => (
                  <TableRow key={loan.id}>
                    <TableCell>
                      <Link
                        href={`/dashboard/loans/${loan.id}`}
                        className="flex items-center gap-3 font-medium hover:underline"
                      >
                        <LoanIcon />
                        {loan.personName}
                      </Link>
                    </TableCell>
                    <TableCell className="whitespace-nowrap text-muted-foreground">
                      {date(loan.loanDate)}
                    </TableCell>
                    <TableCell className="whitespace-nowrap text-muted-foreground">
                      {date(loan.nextDueDate)}
                    </TableCell>
                    <TableCell>
                      <LoanStatusBadge status={loan.status} />
                    </TableCell>
                    <TableCell className="whitespace-nowrap text-right tabular-nums">
                      <span className="block font-semibold">
                        {money(Math.max(0, loan.pendingCents))}
                      </span>
                      <span className="block text-xs text-muted-foreground">
                        {money(loan.principalCents)}
                      </span>
                    </TableCell>
                    <TableCell className="text-center">
                      <LoansRowActions loan={loan} />
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>

          <ul className="md:hidden">
            {loans.map((loan) => (
              <li
                key={loan.id}
                className="grid grid-cols-[auto_minmax(0,1fr)_auto_auto] items-center gap-3 border-b border-dashed py-3 last:border-b-0"
              >
                <LoanIcon />
                <Link href={`/dashboard/loans/${loan.id}`} className="min-w-0">
                  <span className="block truncate font-medium">
                    {loan.personName}
                  </span>
                  <span className="mt-0.5 flex items-center gap-2 text-xs text-muted-foreground">
                    <LoanStatusBadge status={loan.status} />
                    {loan.nextDueDate && date(loan.nextDueDate)}
                  </span>
                </Link>
                <span className="text-right">
                  <span className="block whitespace-nowrap font-semibold tabular-nums">
                    {money(Math.max(0, loan.pendingCents))}
                  </span>
                  <span className="block text-xs text-muted-foreground">
                    {money(loan.principalCents)}
                  </span>
                </span>
                <LoansRowActions loan={loan} />
              </li>
            ))}
          </ul>
        </>
      )}

      <TablePagination
        currentPage={currentPage}
        totalPages={meta.totalPages}
        limit={meta.limit}
        totalObjects={meta.totalObjects}
        itemCount={loans.length}
        entity={t("loans.title").toLowerCase()}
        disabled={isPending}
        onPageChange={handlePageChange}
      />
    </div>
  )
}

"use client"

import { Button } from "@/components/ui/button"
import { SearchInput } from "@/components/display/search-input"
import { TransferIcon } from "@/components/display/list-avatar"
import { cn } from "@/lib/utils"
import { ArrowRight } from "lucide-react"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import type { Transfer } from "@/app/actions/transfers"
import { TransfersRowActions } from "./transfers-row-actions"
import { formatAmount } from "@/utils/helpers/format-amount"
import { formatDateOnlyShort } from "@/utils/helpers/format-date-only"
import { TransfersFilters } from "@/components/filters/transfers-filters"
import { useUserPreferences } from "@/components/preferences/user-preferences-provider"
import { useI18n } from "@/components/i18n/i18n-provider"
import { TablePagination } from "@/components/display/table-pagination"
import { useTableSearchParams } from "@/hooks/use-table-search-params"
import { formatDateTime } from "@/utils/helpers/format-date-time"

type SortField = "transferDate" | "amountCents" | "updatedAt"

interface TransfersTableProps {
  transfers: Transfer[]
  meta: {
    page: number
    limit: number
    totalObjects: number
    totalPages: number
  }
}

export function TransfersTable({
  transfers,
  meta,
}: Readonly<TransfersTableProps>) {
  const { preferredCurrency, timeZoneIana, locale } = useUserPreferences()
  const { t } = useI18n()
  const {
    isPending,
    currentPage,
    search,
    handleSearch,
    handleSort,
    handlePageChange,
    getSortIcon,
  } = useTableSearchParams<SortField>("/dashboard/transfers")

  const sortLabels: Record<SortField, string> = {
    transferDate: t("transfers.table.date"),
    updatedAt: t("transfers.table.updatedAt"),
    amountCents: t("transfers.table.amount"),
  }
  const sortButton = (field: SortField, className?: string) => (
    <Button
      variant="ghost"
      size="sm"
      className={cn("-ml-3 h-8", className)}
      onClick={() => handleSort(field)}
    >
      {sortLabels[field]}
      {getSortIcon(field)}
    </Button>
  )

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-2">
        <SearchInput
          placeholder={t("transfers.search.placeholder")}
          value={search}
          onChange={(e) => handleSearch(e.target.value)}
        />
        <TransfersFilters />
      </div>

      {transfers.length === 0 ? (
        <p className="rounded-2xl border bg-card px-4 py-10 text-center text-muted-foreground">
          {t("transfers.table.empty")}
        </p>
      ) : (
        <>
          <div className="hidden md:block">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>{t("transfers.table.description")}</TableHead>
                  <TableHead>
                    {t("transfers.table.fromAccount")} →{" "}
                    {t("transfers.table.toAccount")}
                  </TableHead>
                  <TableHead>{sortButton("transferDate")}</TableHead>
                  <TableHead>{sortButton("updatedAt")}</TableHead>
                  <TableHead className="text-right">
                    {sortButton("amountCents", "-mr-3")}
                  </TableHead>
                  <TableHead className="w-14">
                    <span className="sr-only">
                      {t("transfers.table.actions")}
                    </span>
                  </TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {transfers.map((transfer) => (
                  <TableRow key={transfer.id}>
                    <TableCell>
                      <span className="flex items-center gap-3">
                        <TransferIcon className="h-9 w-9" />
                        <span className="font-medium">
                          {transfer.description}
                        </span>
                      </span>
                    </TableCell>
                    <TableCell>
                      <TransferFlow transfer={transfer} />
                    </TableCell>
                    <TableCell className="whitespace-nowrap text-muted-foreground">
                      {formatDateOnlyShort(transfer.transferDate, timeZoneIana)}
                    </TableCell>
                    <TableCell className="text-muted-foreground">
                      {formatDateTime(transfer.updatedAt, locale, timeZoneIana)}
                    </TableCell>
                    <TableCell className="whitespace-nowrap text-right font-semibold tabular-nums">
                      {formatAmount(transfer.amountCents, preferredCurrency)}
                    </TableCell>
                    <TableCell className="text-center">
                      <TransfersRowActions transfer={transfer} />
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>

          <ul className="md:hidden">
            {transfers.map((transfer) => (
              <li
                key={transfer.id}
                className="grid grid-cols-[auto_minmax(0,1fr)_auto_auto] items-center gap-3 border-b border-dashed py-3 last:border-b-0"
              >
                <TransferIcon />
                <span className="min-w-0">
                  <span className="block truncate font-medium">
                    {transfer.description}
                  </span>
                  <TransferFlow
                    transfer={transfer}
                    className="text-xs text-muted-foreground"
                  />
                </span>
                <span className="text-right">
                  <span className="block whitespace-nowrap font-semibold tabular-nums">
                    {formatAmount(transfer.amountCents, preferredCurrency)}
                  </span>
                  <span className="block text-xs text-muted-foreground">
                    {formatDateOnlyShort(transfer.transferDate, timeZoneIana)}
                  </span>
                </span>
                <TransfersRowActions transfer={transfer} />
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
        itemCount={transfers.length}
        entity={t("transfers.title").toLowerCase()}
        disabled={isPending}
        onPageChange={handlePageChange}
      />
    </div>
  )
}

function TransferFlow({
  transfer,
  className,
}: Readonly<{ transfer: Transfer; className?: string }>) {
  return (
    <span className={cn("flex min-w-0 items-center gap-1.5", className)}>
      <span className="truncate">{transfer.fromAccount.name}</span>
      <ArrowRight
        className="h-3.5 w-3.5 shrink-0 text-muted-foreground"
        aria-hidden="true"
      />
      <span className="sr-only">→</span>
      <span className="truncate">{transfer.toAccount.name}</span>
    </span>
  )
}

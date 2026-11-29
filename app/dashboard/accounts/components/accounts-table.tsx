"use client"

import { SearchInput } from "@/components/display/search-input"
import { SortBar } from "@/components/display/sort-bar"
import { AccountTypeIcon } from "@/components/display/list-avatar"
import { cn } from "@/lib/utils"
import type { Account } from "@/app/actions/transactions/types"
import { AccountsRowActions } from "./accounts-row-actions"
import { AccountsExportAction } from "./accounts-export-action"
import { formatAmount } from "@/utils/helpers/format-amount"
import { humanizeAccountType } from "@/utils/helpers/humanize-account-type"
import { AccountsFilters } from "@/components/filters/accounts-filters"
import { useUserPreferences } from "@/components/preferences/user-preferences-provider"
import { useI18n } from "@/components/i18n/i18n-provider"
import { TablePagination } from "@/components/display/table-pagination"
import { useTableSearchParams } from "@/hooks/use-table-search-params"
import { formatDateTime } from "@/utils/helpers/format-date-time"

type SortField = "name" | "accountType" | "currentBalanceCents" | "updatedAt"
const SORT_FIELDS: SortField[] = [
  "name",
  "accountType",
  "currentBalanceCents",
  "updatedAt",
]

interface AccountsTableProps {
  accounts: Account[]
  meta: {
    page: number
    limit: number
    totalObjects: number
    totalPages: number
  }
}

export function AccountsTable({
  accounts,
  meta,
}: Readonly<AccountsTableProps>) {
  const { preferredCurrency, timeZoneIana, preferredLanguage, locale } =
    useUserPreferences()
  const { t } = useI18n()
  const {
    isPending,
    currentPage,
    search,
    handleSearch,
    handleSort,
    handlePageChange,
    getSortIcon,
  } = useTableSearchParams<SortField>("/dashboard/accounts")

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-2">
        <SearchInput
          placeholder={t("accounts.searchPlaceholder")}
          value={search}
          onChange={(e) => handleSearch(e.target.value)}
        />
        <AccountsFilters />
        <AccountsExportAction />
      </div>

      <SortBar
        fields={SORT_FIELDS}
        labels={{
          name: t("accounts.table.name"),
          accountType: t("accounts.table.type"),
          currentBalanceCents: t("accounts.table.balance"),
          updatedAt: t("accounts.table.updatedAt"),
        }}
        onSort={handleSort}
        sortIcon={getSortIcon}
      />

      {accounts.length === 0 ? (
        <p className="rounded-2xl border bg-card px-4 py-10 text-center text-muted-foreground">
          {t("accounts.table.empty")}
        </p>
      ) : (
        <ul className="grid gap-3 sm:grid-cols-[repeat(auto-fill,minmax(230px,1fr))]">
          {accounts.map((account) => (
            <li
              key={account.id}
              className="grid grid-cols-[auto_minmax(0,1fr)_auto_auto] items-center gap-3 rounded-3xl border bg-card p-4 sm:grid-cols-[minmax(0,1fr)_auto] sm:gap-y-3.5"
            >
              <AccountTypeIcon accountType={account.accountType} />
              <div className="min-w-0 sm:order-3 sm:col-span-2">
                <p className="truncate font-semibold">{account.name}</p>
                <p className="truncate text-xs text-muted-foreground">
                  {humanizeAccountType(account.accountType, preferredLanguage)}
                </p>
              </div>
              <p
                className={cn(
                  "whitespace-nowrap text-right font-semibold tabular-nums sm:order-4 sm:col-span-2 sm:text-left sm:text-[1.375rem]",
                  account.currentBalanceCents < 0 && "text-destructive"
                )}
              >
                {formatAmount(account.currentBalanceCents, preferredCurrency)}
              </p>
              <div className="sm:order-2 sm:justify-self-end">
                <AccountsRowActions account={account} />
              </div>
              <p className="hidden text-xs text-muted-foreground sm:order-5 sm:col-span-2 sm:block">
                {t("accounts.table.updatedAt")}:{" "}
                <span>
                  {formatDateTime(account.updatedAt, locale, timeZoneIana)}
                </span>
              </p>
            </li>
          ))}
        </ul>
      )}

      <TablePagination
        currentPage={currentPage}
        totalPages={meta.totalPages}
        limit={meta.limit}
        totalObjects={meta.totalObjects}
        itemCount={accounts.length}
        entity={t("accounts.title").toLowerCase()}
        disabled={isPending}
        onPageChange={handlePageChange}
      />
    </div>
  )
}

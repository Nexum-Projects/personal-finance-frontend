"use client"

import { SearchInput } from "@/components/display/search-input"
import type {
  Transaction,
  Category,
  Account,
} from "@/app/actions/transactions/types"
import { TransactionsRowActions } from "./transactions-row-actions"
import { TransactionsList } from "./transactions-list"
import { TransactionsFilters } from "@/components/filters/transactions-filters"
import { TransactionsExportAction } from "./transactions-export-action"
import { useI18n } from "@/components/i18n/i18n-provider"
import { TablePagination } from "@/components/display/table-pagination"
import { useTableSearchParams } from "@/hooks/use-table-search-params"

type SortField = "amountCents" | "transactionDate" | "createdAt" | "updatedAt"

interface AllTransactionsTableProps {
  transactions: Transaction[]
  meta: {
    page: number
    limit: number
    totalObjects: number
    totalPages: number
  }
  basePath: string
  categories?: Category[]
  accounts?: Account[]
}

export function AllTransactionsTable({
  transactions,
  meta,
  basePath,
  categories = [],
  accounts = [],
}: Readonly<AllTransactionsTableProps>) {
  const { t } = useI18n()
  const {
    isPending,
    currentPage,
    search,
    handleSearch,
    handleSort,
    handlePageChange,
    getSortIcon,
  } = useTableSearchParams<SortField>(basePath)

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-2">
        <SearchInput
          placeholder={t("transactions.search.all")}
          value={search}
          onChange={(e) => handleSearch(e.target.value)}
        />
        <TransactionsFilters
          startDateParamName="startDate"
          endDateParamName="endDate"
          categories={categories}
          accounts={accounts}
        />
        <TransactionsExportAction />
      </div>

      <TransactionsList
        transactions={transactions}
        dateLabel={t("transactions.table.date")}
        onSort={handleSort}
        sortIcon={getSortIcon}
        renderActions={(transaction) => (
          <TransactionsRowActions
            transaction={transaction}
            categoryType={transaction.category.categoryType}
            basePath={
              transaction.category.categoryType === "INCOME"
                ? "/dashboard/transactions/income"
                : "/dashboard/transactions/expenses"
            }
          />
        )}
      />

      <TablePagination
        currentPage={currentPage}
        totalPages={meta.totalPages}
        limit={meta.limit}
        totalObjects={meta.totalObjects}
        itemCount={transactions.length}
        entity={t("transactions.title").toLowerCase()}
        disabled={isPending}
        onPageChange={handlePageChange}
      />
    </div>
  )
}

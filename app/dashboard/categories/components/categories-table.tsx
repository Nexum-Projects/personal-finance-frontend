"use client"

import { SearchInput } from "@/components/display/search-input"
import { SortBar } from "@/components/display/sort-bar"
import { InitialAvatar } from "@/components/display/list-avatar"
import { humanizeCategoryType } from "@/utils/helpers/humanize-category-type"
import type { Category } from "@/app/actions/categories/types"
import { CategoriesRowActions } from "./categories-row-actions"
import { CategoriesFilters } from "@/components/filters/categories-filters"
import { useUserPreferences } from "@/components/preferences/user-preferences-provider"
import { useI18n } from "@/components/i18n/i18n-provider"
import { TablePagination } from "@/components/display/table-pagination"
import { useTableSearchParams } from "@/hooks/use-table-search-params"
import { formatDateTime } from "@/utils/helpers/format-date-time"
type SortField = "name" | "categoryType" | "updatedAt"
const SORT_FIELDS: SortField[] = ["name", "categoryType", "updatedAt"]

interface CategoriesTableProps {
  categories: Category[]
  meta: {
    page: number
    limit: number
    totalObjects: number
    totalPages: number
  }
}

export function CategoriesTable({
  categories,
  meta,
}: Readonly<CategoriesTableProps>) {
  const { preferredLanguage, locale, timeZoneIana } = useUserPreferences()
  const { t } = useI18n()
  const {
    isPending,
    currentPage,
    search,
    handleSearch,
    handleSort,
    handlePageChange,
    getSortIcon,
  } = useTableSearchParams<SortField>("/dashboard/categories")

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-2">
        <SearchInput
          placeholder={t("categories.searchPlaceholder")}
          value={search}
          onChange={(e) => handleSearch(e.target.value)}
        />
        <CategoriesFilters />
      </div>

      <SortBar
        fields={SORT_FIELDS}
        labels={{
          name: t("categories.table.name"),
          categoryType: t("categories.table.type"),
          updatedAt: t("categories.table.updatedAt"),
        }}
        onSort={handleSort}
        sortIcon={getSortIcon}
      />

      {categories.length === 0 ? (
        <p className="rounded-2xl border bg-card px-4 py-10 text-center text-muted-foreground">
          {t("categories.table.empty")}
        </p>
      ) : (
        <ul className="grid grid-cols-2 gap-2.5 sm:grid-cols-[repeat(auto-fill,minmax(170px,1fr))]">
          {categories.map((category) => (
            <li
              key={category.id}
              className="grid content-start gap-2.5 rounded-[1.25rem] border bg-card p-3.5"
            >
              <div className="flex items-center justify-between gap-2">
                <InitialAvatar name={category.name} />
                <CategoriesRowActions category={category} />
              </div>
              <div className="min-w-0">
                <p className="break-words font-semibold">{category.name}</p>
                <p className="text-xs text-muted-foreground">
                  {humanizeCategoryType(
                    category.categoryType,
                    preferredLanguage
                  )}
                </p>
                <p className="text-xs text-muted-foreground">
                  {formatDateTime(category.updatedAt, locale, timeZoneIana)}
                </p>
              </div>
            </li>
          ))}
        </ul>
      )}

      <TablePagination
        currentPage={currentPage}
        totalPages={meta.totalPages}
        limit={meta.limit}
        totalObjects={meta.totalObjects}
        itemCount={categories.length}
        entity={t("categories.title").toLowerCase()}
        disabled={isPending}
        onPageChange={handlePageChange}
      />
    </div>
  )
}

import { Suspense } from "react"
import Link from "next/link"
import { Plus } from "lucide-react"
import {
  findManyLoans,
  type LoanDirection,
  type LoanStatus,
} from "@/app/actions/loans"
import { PageContainer } from "@/components/display/containers/page-container"
import { PageHeader } from "@/components/display/page-header/page-header"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { getServerI18n } from "@/utils/i18n/server"
import { parseSearchParams } from "@/utils/parsers/parse-search-params"
import { LoansTable } from "./components/loans-table"

type Props = Readonly<{
  searchParams: Promise<{
    page?: string
    limit?: string
    search?: string
    direction?: string
    status?: string
  }>
}>

const STATUSES: LoanStatus[] = ["OPEN", "PAID", "OVERDUE"]

export default async function LoansPage(props: Props) {
  const { t } = await getServerI18n()
  const searchParams = await props.searchParams
  const parsed = parseSearchParams(searchParams, {
    page: 1,
    limit: 10,
    order: "DESC",
    orderBy: "",
    search: "",
  })
  const direction: LoanDirection =
    searchParams.direction === "BORROWED" ? "BORROWED" : "LENT"
  const status = STATUSES.find((value) => value === searchParams.status)

  const result = await findManyLoans({
    page: parsed.page,
    limit: parsed.limit,
    search: parsed.search,
    direction,
    status,
    pagination: true,
  })

  const header = (
    <PageHeader
      title={t("loans.title")}
      description={t("loans.subtitle")}
      actions={
        <Button asChild>
          <Link href={`/dashboard/loans/new?direction=${direction}`}>
            <Plus className="mr-2 h-4 w-4" />
            {t("loans.new")}
          </Link>
        </Button>
      }
    />
  )

  if (result.status === "error") {
    return (
      <PageContainer>
        {header}
        <Card>
          <CardHeader>
            <CardTitle>{t("loans.errorLoad")}</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-destructive">{result.errors[0]?.message}</p>
          </CardContent>
        </Card>
      </PageContainer>
    )
  }

  return (
    <PageContainer>
      {header}
      <section aria-label={t("loans.title")}>
        <Suspense fallback={<div>{t("common.loading")}</div>}>
          <LoansTable
            loans={result.data.data}
            meta={result.data.meta}
            direction={direction}
            status={status}
          />
        </Suspense>
      </section>
    </PageContainer>
  )
}

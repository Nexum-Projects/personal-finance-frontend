import type { Metadata } from "next"

import { listInvitations } from "@/app/actions/invitations"
import { PageContainer } from "@/components/display/containers/page-container"
import { PageHeader } from "@/components/display/page-header/page-header"
import {
  Card,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { getServerI18n } from "@/utils/i18n/server"
import { InvitationsManager } from "./components/invitations-manager"

export async function generateMetadata(): Promise<Metadata> {
  const { t } = await getServerI18n()
  return { title: t("admin.invitations.title") }
}

export default async function AdminInvitationsPage() {
  const { t } = await getServerI18n()
  const result = await listInvitations()

  return (
    <PageContainer>
      <PageHeader
        title={t("admin.invitations.title")}
        description={t("admin.invitations.subtitle")}
      />
      {result.status === "error" ? (
        <Card>
          <CardHeader>
            <CardTitle>{result.errors[0]?.title}</CardTitle>
            <CardDescription>{result.errors[0]?.message}</CardDescription>
          </CardHeader>
        </Card>
      ) : (
        <InvitationsManager invitations={result.data} />
      )}
    </PageContainer>
  )
}

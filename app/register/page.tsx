import Image from "next/image"
import Link from "next/link"
import { MailQuestion } from "lucide-react"

import { previewInvitation } from "@/app/actions/invitations"
import { Button } from "@/components/ui/button"
import {
  Card,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { getServerI18n } from "@/utils/i18n/server"
import { RegisterForm } from "./register-form"

type Props = Readonly<{ searchParams: Promise<{ token?: string }> }>

export default async function RegisterPage({ searchParams }: Props) {
  const { token } = await searchParams
  const preview = token ? await previewInvitation(token) : null

  if (token && preview?.status === "success") {
    return <RegisterForm invitationToken={token} email={preview.data.email} />
  }

  // Without a link there is no form: accounts are created by invitation only.
  const { t } = await getServerI18n()
  const reason = token ? "invalid" : "missing"

  return (
    <div className="flex min-h-screen items-center justify-center bg-background p-4">
      <Card className="w-full max-w-md text-center">
        <CardHeader className="items-center space-y-3">
          <Image
            src="/images/logo_2.png"
            alt="Nexum Finanzas Personales"
            width={240}
            height={105}
            priority
            className="h-auto w-auto invert"
          />
          <MailQuestion
            className="h-8 w-8 text-muted-foreground"
            aria-hidden="true"
          />
          <CardTitle className="text-xl font-bold">
            {t(`auth.invitation.${reason}.title`)}
          </CardTitle>
          <CardDescription>
            {t(`auth.invitation.${reason}.description`)}
          </CardDescription>
          <Button asChild variant="outline" className="mt-2">
            <Link href="/login">{t("auth.register.login")}</Link>
          </Button>
        </CardHeader>
      </Card>
    </div>
  )
}

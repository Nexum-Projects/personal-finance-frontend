"use client"

import { type FormEvent, useState } from "react"
import { useRouter } from "next/navigation"
import { Check, Copy, Loader2, MailPlus } from "lucide-react"
import { toast } from "sonner"

import {
  createInvitation,
  revokeInvitation,
  type Invitation,
  type InvitationStatus,
} from "@/app/actions/invitations"
import { useI18n } from "@/components/i18n/i18n-provider"
import { useUserPreferences } from "@/components/preferences/user-preferences-provider"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { cn } from "@/lib/utils"
import { formatDateTime } from "@/utils/helpers/format-date-time"

const STATUS_CLASS: Record<InvitationStatus, string> = {
  PENDING: "bg-primary/10 text-primary",
  USED: "bg-success/10 text-success",
  REVOKED: "bg-muted text-muted-foreground",
  EXPIRED: "bg-muted text-muted-foreground",
}

export function InvitationsManager({
  invitations,
}: Readonly<{ invitations: Invitation[] }>) {
  const { t } = useI18n()
  const { locale, timeZoneIana } = useUserPreferences()
  const router = useRouter()
  const [email, setEmail] = useState("")
  const [creating, setCreating] = useState(false)
  const [link, setLink] = useState<string | null>(null)
  const [copied, setCopied] = useState(false)
  const [revoking, setRevoking] = useState<string | null>(null)

  const onCreate = async (event: FormEvent) => {
    event.preventDefault()
    setCreating(true)
    try {
      const result = await createInvitation(email)
      if (result.status === "error") {
        toast.error(result.errors[0]?.title, {
          description: result.errors[0]?.message,
        })
        return
      }
      setLink(result.data.invitationLink)
      setCopied(false)
      setEmail("")
      router.refresh()
    } finally {
      setCreating(false)
    }
  }

  const onCopy = async () => {
    if (!link) return
    await navigator.clipboard.writeText(link)
    setCopied(true)
  }

  const onRevoke = async (id: string) => {
    setRevoking(id)
    try {
      const result = await revokeInvitation(id)
      if (result.status === "error") {
        toast.error(result.errors[0]?.title, {
          description: result.errors[0]?.message,
        })
        return
      }
      toast.success(t("admin.invitations.revoked"))
      router.refresh()
    } finally {
      setRevoking(null)
    }
  }

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="text-base">
            {t("admin.invitations.create.title")}
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <form
            className="flex flex-col gap-3 sm:flex-row sm:items-end"
            onSubmit={onCreate}
          >
            <div className="flex-1 space-y-2">
              <Label htmlFor="invitation-email">
                {t("admin.invitations.create.email")}
              </Label>
              <Input
                id="invitation-email"
                type="email"
                required
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                placeholder="persona@correo.com"
                disabled={creating}
              />
            </div>
            <Button type="submit" disabled={creating} className="gap-1.5">
              {creating ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <MailPlus className="h-4 w-4" />
              )}
              {t("admin.invitations.create.submit")}
            </Button>
          </form>

          {link && (
            <div className="space-y-2 rounded-xl border border-border bg-muted/40 p-3">
              <p className="text-sm text-muted-foreground">
                {t("admin.invitations.link.hint")}
              </p>
              <div className="flex flex-col gap-2 sm:flex-row">
                <Input
                  readOnly
                  value={link}
                  aria-label={t("admin.invitations.link.label")}
                  className="font-mono text-xs"
                />
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => void onCopy()}
                  className="gap-1.5"
                >
                  {copied ? (
                    <Check className="h-4 w-4" />
                  ) : (
                    <Copy className="h-4 w-4" />
                  )}
                  {copied
                    ? t("admin.invitations.link.copied")
                    : t("admin.invitations.link.copy")}
                </Button>
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      <Card>
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>{t("admin.invitations.table.email")}</TableHead>
                <TableHead>{t("admin.invitations.table.status")}</TableHead>
                <TableHead className="hidden md:table-cell">
                  {t("admin.invitations.table.createdAt")}
                </TableHead>
                <TableHead className="hidden md:table-cell">
                  {t("admin.invitations.table.expiresAt")}
                </TableHead>
                <TableHead className="text-right">
                  <span className="sr-only">
                    {t("admin.users.table.actions")}
                  </span>
                </TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {invitations.length === 0 ? (
                <TableRow>
                  <TableCell
                    colSpan={5}
                    className="py-8 text-center text-muted-foreground"
                  >
                    {t("admin.invitations.table.empty")}
                  </TableCell>
                </TableRow>
              ) : (
                invitations.map((invitation) => (
                  <TableRow key={invitation.id}>
                    <TableCell className="max-w-[12rem] truncate font-medium sm:max-w-none">
                      {invitation.email}
                    </TableCell>
                    <TableCell>
                      <span
                        className={cn(
                          "rounded-full px-2.5 py-1 text-xs font-medium",
                          STATUS_CLASS[invitation.status]
                        )}
                      >
                        {t(`admin.invitations.status.${invitation.status}`)}
                      </span>
                    </TableCell>
                    <TableCell className="hidden md:table-cell">
                      {formatDateTime(
                        invitation.createdAt,
                        locale,
                        timeZoneIana
                      )}
                    </TableCell>
                    <TableCell className="hidden md:table-cell">
                      {invitation.status === "PENDING"
                        ? formatDateTime(
                            invitation.expiresAt,
                            locale,
                            timeZoneIana
                          )
                        : "—"}
                    </TableCell>
                    <TableCell className="text-right">
                      {invitation.status === "PENDING" && (
                        <Button
                          type="button"
                          size="sm"
                          variant="outline"
                          disabled={revoking === invitation.id}
                          onClick={() => void onRevoke(invitation.id)}
                        >
                          {t("admin.invitations.revoke")}
                        </Button>
                      )}
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  )
}

"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { ArrowLeft, MailPlus, Users } from "lucide-react"
import { cn } from "@/lib/utils"
import { useI18n } from "@/components/i18n/i18n-provider"
import { SidebarUserSection } from "@/components/dashboard/sidebar-user-section"
import {
  SidebarLogo,
  sidebarActiveClass,
  sidebarLinkClass,
} from "@/components/dashboard/Sidebar"

const handleLinkClick = (onClose?: () => void) => {
  if (onClose && typeof window !== "undefined" && window.innerWidth < 1024) {
    onClose()
  }
}

type AdminSidebarProps = Readonly<{
  onClose?: () => void
}>

export function AdminSidebar({ onClose }: AdminSidebarProps) {
  const pathname = usePathname()
  const { t } = useI18n()

  const usersActive = pathname.startsWith("/dashboard/admin/users")
  const invitationsActive = pathname.startsWith("/dashboard/admin/invitations")

  return (
    <div className="flex h-[100dvh] w-60 flex-col bg-sidebar text-white">
      <div className="flex items-center gap-2.5 px-5 pb-5 pt-6">
        <SidebarLogo />
        <div className="min-w-0 leading-tight">
          <p className="text-lg font-semibold">Nexum</p>
          <p className="text-xs font-medium text-sidebar-foreground">
            {t("admin.sidebar.brandSubtitle")}
          </p>
        </div>
      </div>

      <nav className="flex-1 space-y-1 overflow-y-auto px-4">
        <Link
          href="/dashboard"
          onClick={() => handleLinkClick(onClose)}
          className={cn(sidebarLinkClass, "border border-white/10")}
        >
          <ArrowLeft
            className="h-[18px] w-[18px] shrink-0"
            aria-hidden="true"
          />
          {t("admin.sidebar.backToApp")}
        </Link>

        <p className="px-3 pb-1 pt-4 text-xs font-semibold uppercase tracking-wide text-sidebar-foreground">
          {t("admin.sidebar.sectionMenu")}
        </p>

        <Link
          href="/dashboard/admin/users"
          onClick={() => handleLinkClick(onClose)}
          aria-current={usersActive ? "page" : undefined}
          className={cn(sidebarLinkClass, usersActive && sidebarActiveClass)}
        >
          <Users className="h-[18px] w-[18px] shrink-0" aria-hidden="true" />
          {t("admin.nav.users")}
        </Link>

        <Link
          href="/dashboard/admin/invitations"
          onClick={() => handleLinkClick(onClose)}
          aria-current={invitationsActive ? "page" : undefined}
          className={cn(
            sidebarLinkClass,
            invitationsActive && sidebarActiveClass
          )}
        >
          <MailPlus className="h-[18px] w-[18px] shrink-0" aria-hidden="true" />
          {t("admin.nav.invitations")}
        </Link>
      </nav>

      <SidebarUserSection onClose={onClose} />
    </div>
  )
}

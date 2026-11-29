"use client"

import { useEffect, useState } from "react"
import Link from "next/link"
import Image from "next/image"
import { usePathname } from "next/navigation"
import getCurrentUser from "@/app/actions/users/get-current-user"
import { useI18n } from "@/components/i18n/i18n-provider"
import {
  House,
  Tag,
  Wallet,
  BarChart3,
  List,
  ArrowLeftRight,
  BookOpen,
  CreditCard,
  HandCoins,
  PiggyBank,
  Shield,
} from "lucide-react"
import { cn } from "@/lib/utils"
import { SidebarUserSection } from "@/components/dashboard/sidebar-user-section"

const handleLinkClick = (onClose?: () => void) => {
  if (onClose && typeof window !== "undefined" && window.innerWidth < 1024) {
    onClose()
  }
}

const mainNavigationItems = [
  { nameKey: "nav.dashboard", href: "/dashboard", icon: House },
  { nameKey: "nav.accounts", href: "/dashboard/accounts", icon: Wallet },
  { nameKey: "nav.cards", href: "/dashboard/cards", icon: CreditCard },
  { nameKey: "nav.loans", href: "/dashboard/loans", icon: HandCoins },
  {
    nameKey: "nav.savingsGoals",
    href: "/dashboard/savings-goals",
    icon: PiggyBank,
  },
  { nameKey: "nav.transactions", href: "/dashboard/transactions", icon: List },
  {
    nameKey: "nav.transfers",
    href: "/dashboard/transfers",
    icon: ArrowLeftRight,
  },
  { nameKey: "nav.categories", href: "/dashboard/categories", icon: Tag },
  {
    nameKey: "nav.monthlyBudgets",
    href: "/dashboard/monthly-periods",
    icon: BarChart3,
  },
  { nameKey: "nav.docs", href: "/dashboard/docs", icon: BookOpen },
]

const adminNavigationItem = {
  nameKey: "nav.admin",
  href: "/dashboard/admin/users",
  icon: Shield,
}

type SidebarProps = Readonly<{
  onClose?: () => void
}>

export function Sidebar({ onClose }: SidebarProps) {
  const pathname = usePathname()
  const { t } = useI18n()
  const [showAdminNav, setShowAdminNav] = useState(false)

  useEffect(() => {
    const loadAdminVisibility = async () => {
      const currentUser = await getCurrentUser()
      if (currentUser?.role === "SYSADMIN") {
        setShowAdminNav(true)
        return
      }

      setShowAdminNav(false)
      if (!currentUser) {
        try {
          const cookies = document.cookie.split(";")
          const sessionCookie = cookies.find((c) =>
            c.trim().startsWith("session=")
          )
          if (sessionCookie) {
            try {
              const token = sessionCookie.split("=")[1]
              const payload = JSON.parse(atob(token.split(".")[1]))
              setShowAdminNav(payload?.role === "SYSADMIN")
            } catch {
              // Ignorar
            }
          }
        } catch {
          // Ignorar
        }
      }
    }

    loadAdminVisibility()
  }, [pathname])

  const navigationItems = showAdminNav
    ? [...mainNavigationItems, adminNavigationItem]
    : mainNavigationItems

  return (
    <div className="flex h-[100dvh] w-60 flex-col bg-sidebar text-white">
      <div className="flex items-center gap-2.5 px-5 pb-5 pt-6">
        <SidebarLogo />
        <div className="leading-tight">
          <p className="text-lg font-semibold">Nexum</p>
          <p className="text-xs text-sidebar-foreground">Finanzas Personales</p>
        </div>
      </div>

      <nav className="flex-1 space-y-1 overflow-y-auto px-4">
        {navigationItems.map((item) => {
          const Icon = item.icon
          const isActive =
            item.href === "/dashboard"
              ? pathname === item.href
              : item.href.startsWith("/dashboard/admin")
                ? pathname.startsWith("/dashboard/admin")
                : pathname.startsWith(item.href)

          return (
            <Link
              key={item.href}
              href={item.href}
              onClick={() => handleLinkClick(onClose)}
              aria-current={isActive ? "page" : undefined}
              className={cn(sidebarLinkClass, isActive && sidebarActiveClass)}
            >
              <Icon className="h-[18px] w-[18px] shrink-0" aria-hidden="true" />
              {t(item.nameKey as any)}
            </Link>
          )
        })}
      </nav>

      <SidebarUserSection onClose={onClose} />
    </div>
  )
}

export const sidebarLinkClass =
  "flex min-h-11 items-center gap-2.5 rounded-xl px-3 text-sm font-medium text-sidebar-foreground transition-colors hover:bg-sidebar-accent hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
export const sidebarActiveClass = "bg-sidebar-accent text-white"

export function SidebarLogo() {
  return (
    <span className="grid h-[34px] w-[34px] shrink-0 place-items-center rounded-[10px] bg-brand">
      <Image
        src="/images/logo_1.png"
        alt="Nexum Finanzas Personales"
        width={22}
        height={20}
        priority
        className="h-5 w-auto"
      />
    </span>
  )
}

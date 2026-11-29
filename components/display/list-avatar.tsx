import {
  ArrowLeftRight,
  Banknote,
  CreditCard,
  HandCoins,
  Landmark,
  PiggyBank,
  TrendingUp,
  Wallet,
  type LucideIcon,
} from "lucide-react"
import { cn } from "@/lib/utils"

const TONES = [
  "bg-brand-soft text-brand",
  "bg-success-soft text-success",
  "bg-warning-soft text-warning",
  "bg-violet-soft text-violet",
  "bg-destructive-soft text-destructive",
] as const

/** Color fijo derivado del nombre: las categorías no guardan color. */
export function toneFor(name: string) {
  const sum = Array.from(name).reduce(
    (acc, c) => acc + (c.codePointAt(0) ?? 0),
    0
  )
  return TONES[sum % TONES.length]
}

const box =
  "grid shrink-0 place-items-center rounded-xl [&>svg]:h-[18px] [&>svg]:w-[18px]"

export function InitialAvatar({
  name,
  className,
}: Readonly<{ name: string; className?: string }>) {
  return (
    <span
      aria-hidden="true"
      className={cn(box, "h-10 w-10 font-bold", toneFor(name), className)}
    >
      {Array.from(name.trim())[0]?.toUpperCase() ?? "?"}
    </span>
  )
}

const ACCOUNT_ICONS: Record<string, [LucideIcon, (typeof TONES)[number]]> = {
  BANK: [Landmark, TONES[0]],
  CHECKING: [Landmark, TONES[0]],
  SAVINGS: [PiggyBank, TONES[1]],
  CASH: [Banknote, TONES[2]],
  INVESTMENT: [TrendingUp, TONES[3]],
  CREDIT_CARD: [CreditCard, TONES[4]],
  CREDIT: [CreditCard, TONES[4]],
  LOAN: [HandCoins, TONES[4]],
}

export function AccountTypeIcon({
  accountType,
  className,
}: Readonly<{ accountType: string; className?: string }>) {
  const [Icon, tone] = ACCOUNT_ICONS[accountType] ?? [Wallet, TONES[0]]
  return (
    <span aria-hidden="true" className={cn(box, "h-10 w-10", tone, className)}>
      <Icon />
    </span>
  )
}

export function TransferIcon({ className }: Readonly<{ className?: string }>) {
  return (
    <span
      aria-hidden="true"
      className={cn(box, "h-10 w-10", TONES[0], className)}
    >
      <ArrowLeftRight />
    </span>
  )
}

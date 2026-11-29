import type { Category } from "@/app/actions/categories/types"

export interface BudgetTemplateItem {
  id: string
  budgetedCents: number
  category: Category
}

export interface BudgetTemplate {
  id: string
  initialSavingCents: number | null
  items: BudgetTemplateItem[]
  createdAt: string
  updatedAt: string
}

import { z } from "zod"

export const budgetTemplateSchema = z.object({
  initialSaving: z
    .number({ invalid_type_error: "El ahorro inicial debe ser un número" })
    .min(0, "El ahorro inicial no puede ser negativo")
    .optional(),
  items: z
    .array(
      z.object({
        categoryId: z.string().min(1, "La categoría es requerida"),
        amount: z
          .number({
            required_error: "El monto presupuestado es requerido",
            invalid_type_error: "El monto presupuestado debe ser un número",
          })
          .min(0.01, "El monto presupuestado debe ser mayor a 0"),
      })
    )
    .min(1, "Agrega al menos una categoría")
    .refine(
      (items) =>
        new Set(items.map((item) => item.categoryId)).size === items.length,
      "Cada categoría puede aparecer una sola vez"
    ),
})

export type BudgetTemplateFormValues = z.infer<typeof budgetTemplateSchema>

export function budgetTemplatePayload(input: BudgetTemplateFormValues) {
  return {
    initialSavingCents:
      input.initialSaving === undefined
        ? null
        : Math.round(input.initialSaving * 100),
    items: input.items.map((item) => ({
      categoryId: item.categoryId,
      budgetedCents: Math.round(item.amount * 100),
    })),
  }
}

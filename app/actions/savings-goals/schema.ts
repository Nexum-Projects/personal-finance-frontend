import { z } from "zod"

export const savingsGoalSchema = z.object({
  name: z
    .string()
    .trim()
    .min(1, "El nombre es requerido")
    .max(255, "El nombre debe tener máximo 255 caracteres"),
  target: z
    .number({
      required_error: "El objetivo es requerido",
      invalid_type_error: "El objetivo debe ser un número",
    })
    .min(0.01, "El objetivo debe ser mayor a 0"),
  targetDate: z
    .union([
      z
        .string()
        .regex(
          /^\d{4}-\d{2}-\d{2}$/,
          "La fecha debe tener el formato YYYY-MM-DD"
        ),
      z.literal(""),
    ])
    .optional(),
  priority: z
    .number({ invalid_type_error: "La prioridad debe ser un número" })
    .int("La prioridad debe ser un número entero")
    .min(1, "La prioridad debe ser al menos 1")
    .optional(),
  accountIds: z.array(z.string()).min(1, "Elige al menos una cuenta"),
})

export type SavingsGoalFormValues = z.infer<typeof savingsGoalSchema>

/** Cuerpo del API; `targetDate: null` quita la fecha al editar. */
export function savingsGoalPayload(input: SavingsGoalFormValues) {
  return {
    name: input.name,
    targetAmountCents: Math.round(input.target * 100),
    targetDate: input.targetDate || null,
    ...(input.priority === undefined ? {} : { priority: input.priority }),
    accountIds: input.accountIds,
  }
}

import { z } from "zod"

const dayOfMonth = z
  .number({ invalid_type_error: "El día debe ser un número" })
  .int("El día debe ser un número entero")
  .min(1, "El día debe estar entre 1 y 31")
  .max(31, "El día debe estar entre 1 y 31")
  .nullable()
  .optional()

export const accountSchema = z.object({
  name: z
    .string()
    .min(1, "El nombre es requerido")
    .max(255, "El nombre debe tener máximo 255 caracteres"),
  accountType: z
    .string()
    .min(1, "El tipo de cuenta es requerido")
    .max(50, "El tipo de cuenta debe tener máximo 50 caracteres"),
  initialBalance: z
    .number({
      invalid_type_error: "El balance inicial debe ser un número",
    })
    .min(0, "El balance inicial no puede ser negativo")
    .optional(),
  creditLimit: z
    .number({ invalid_type_error: "El límite debe ser un número" })
    .min(0, "El límite no puede ser negativo")
    .nullable()
    .optional(),
  statementDay: dayOfMonth,
  paymentDueDay: dayOfMonth,
})

export type AccountFormValues = z.infer<typeof accountSchema>

export const isCreditCard = (accountType?: string) =>
  accountType === "CREDIT_CARD"

/** Campos de tarjeta para el API; `null` borra el valor al editar. El API los ignora en otros tipos. */
export function creditCardPayload(input: AccountFormValues) {
  if (!isCreditCard(input.accountType)) {
    return { creditLimitCents: null, statementDay: null, paymentDueDay: null }
  }
  return {
    creditLimitCents:
      input.creditLimit == null ? null : Math.round(input.creditLimit * 100),
    statementDay: input.statementDay ?? null,
    paymentDueDay: input.paymentDueDay ?? null,
  }
}

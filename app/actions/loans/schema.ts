import { z } from "zod"

const isoDate = z
  .string()
  .regex(/^\d{4}-\d{2}-\d{2}$/, "La fecha debe tener el formato YYYY-MM-DD")

const optionalDate = z.union([isoDate, z.literal("")]).optional()
const optionalText = z.string().max(2000).optional()
const optionalAccount = z.string().optional()

/** "" o ausente → `null`, que en el API quita el valor al editar. */
const orNull = (value?: string) => value?.trim() || null

export const loanSchema = z
  .object({
    personName: z
      .string()
      .trim()
      .min(1, "La persona es requerida")
      .max(255, "El nombre debe tener máximo 255 caracteres"),
    direction: z.enum(["LENT", "BORROWED"]),
    principal: z
      .number({
        required_error: "El monto es requerido",
        invalid_type_error: "El monto debe ser un número",
      })
      .min(0.01, "El monto debe ser mayor a 0"),
    loanDate: isoDate,
    dueDate: optionalDate,
    note: optionalText,
    accountId: optionalAccount,
    interestModel: z.enum(["NONE", "FIXED_INSTALLMENT", "ON_BALANCE"]),
    interestRatePercent: z
      .number({ invalid_type_error: "La tasa debe ser un número" })
      .min(0, "La tasa no puede ser negativa")
      .max(100, "La tasa debe ser como máximo 100 %")
      .nullable()
      .optional(),
    interestRatePeriod: z.enum(["MONTHLY", "ANNUAL"]),
    termMonths: z
      .number({ invalid_type_error: "El plazo debe ser un número" })
      .int("El plazo debe ser un número entero de meses")
      .min(1, "El plazo debe ser de al menos 1 mes")
      .max(600, "El plazo debe ser como máximo 600 meses")
      .nullable()
      .optional(),
  })
  .refine(
    (data) => data.interestModel === "NONE" || data.interestRatePercent != null,
    { message: "La tasa es requerida", path: ["interestRatePercent"] }
  )
  .refine(
    (data) =>
      data.interestModel !== "FIXED_INSTALLMENT" || data.termMonths != null,
    { message: "El plazo es requerido", path: ["termMonths"] }
  )
  .refine((data) => !data.dueDate || data.dueDate >= data.loanDate, {
    message: "El vencimiento no puede ser anterior a la fecha del préstamo",
    path: ["dueDate"],
  })

export type LoanFormValues = z.infer<typeof loanSchema>

export const loanPaymentSchema = z.object({
  amount: z
    .number({
      required_error: "El monto es requerido",
      invalid_type_error: "El monto debe ser un número",
    })
    .min(0.01, "El monto debe ser mayor a 0"),
  paymentDate: isoDate,
  accountId: optionalAccount,
  note: optionalText,
})

export type LoanPaymentFormValues = z.infer<typeof loanPaymentSchema>

const toCents = (amount: number) => Math.round(amount * 100)

/** Cuerpo del API. Sin interés no se envían tasa ni plazo; `null` borra el valor al editar. */
export function loanPayload(input: LoanFormValues) {
  const hasInterest = input.interestModel !== "NONE"
  return {
    personName: input.personName,
    principalCents: toCents(input.principal),
    loanDate: input.loanDate,
    dueDate: orNull(input.dueDate),
    note: orNull(input.note),
    accountId: orNull(input.accountId),
    interestModel: input.interestModel,
    interestRatePercent: hasInterest
      ? (input.interestRatePercent ?? null)
      : null,
    interestRatePeriod: hasInterest ? input.interestRatePeriod : null,
    termMonths:
      input.interestModel === "FIXED_INSTALLMENT"
        ? (input.termMonths ?? null)
        : null,
  }
}

export function loanPaymentPayload(input: LoanPaymentFormValues) {
  return {
    amountCents: toCents(input.amount),
    paymentDate: input.paymentDate,
    accountId: orNull(input.accountId),
    note: orNull(input.note),
  }
}

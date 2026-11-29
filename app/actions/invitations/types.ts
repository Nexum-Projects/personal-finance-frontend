import { z } from "zod"

export const InvitationSchema = z.object({
  id: z.string(),
  email: z.string(),
  status: z.enum(["PENDING", "USED", "REVOKED", "EXPIRED"]),
  expiresAt: z.string(),
  createdAt: z.string(),
  usedAt: z.string().nullable(),
  revokedAt: z.string().nullable(),
})

export type Invitation = z.infer<typeof InvitationSchema>
export type InvitationStatus = Invitation["status"]

export type InvitationPreview = { email: string; expiresAt: string }

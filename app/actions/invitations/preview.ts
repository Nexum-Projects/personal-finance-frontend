"use server"

import { z } from "zod"
import { actionError } from "@/app/actions/helpers/action-error"
import baseAxios from "../baseAxios"
import type { ActionResponse } from "../types"
import type { InvitationPreview } from "./types"

const ResponseSchema = z.object({
  data: z.object({ email: z.string(), expiresAt: z.string() }),
})

/** Public: whether a registration link still works, and for which email. */
export default async function previewInvitation(
  token: string
): ActionResponse<InvitationPreview> {
  try {
    const response = await baseAxios.post("/auth/invitations/preview", {
      token,
    })
    return { status: "success", data: ResponseSchema.parse(response.data).data }
  } catch (error) {
    return actionError(error)
  }
}

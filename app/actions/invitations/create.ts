"use server"

import { z } from "zod"
import { actionError } from "@/app/actions/helpers/action-error"
import baseAxios from "../baseAxios"
import type { ActionResponse } from "../types"
import { forbiddenUnlessSysadmin } from "./require-sysadmin"
import { type Invitation, InvitationSchema } from "./types"

const ResponseSchema = z.object({
  data: z.object({ invitation: InvitationSchema, invitationLink: z.string() }),
})

export default async function createInvitation(
  email: string
): ActionResponse<{ invitation: Invitation; invitationLink: string }> {
  try {
    const forbidden = await forbiddenUnlessSysadmin()
    if (forbidden) return forbidden

    const response = await baseAxios.post("/invitations", { email })
    return { status: "success", data: ResponseSchema.parse(response.data).data }
  } catch (error) {
    return actionError(error, { redirectOnAuthError: true })
  }
}

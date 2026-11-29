"use server"

import { z } from "zod"
import { actionError } from "@/app/actions/helpers/action-error"
import baseAxios from "../baseAxios"
import type { ActionResponse } from "../types"
import { forbiddenUnlessSysadmin } from "./require-sysadmin"
import { type Invitation, InvitationSchema } from "./types"

const ResponseSchema = z.object({ data: InvitationSchema })

export default async function revokeInvitation(
  invitationId: string
): ActionResponse<Invitation> {
  try {
    const forbidden = await forbiddenUnlessSysadmin()
    if (forbidden) return forbidden

    const response = await baseAxios.patch(
      `/invitations/${encodeURIComponent(invitationId)}/revoke`
    )
    return { status: "success", data: ResponseSchema.parse(response.data).data }
  } catch (error) {
    return actionError(error, { redirectOnAuthError: true })
  }
}

import type { Request } from 'express'

import type { AuthenticatedUser } from './jwt-payload.interface'

export type AuthenticatedRequest = Request & {
  user: AuthenticatedUser
}
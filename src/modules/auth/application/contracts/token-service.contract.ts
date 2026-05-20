import type { AuthenticatedUser } from '../../../../common/interfaces/jwt-payload.interface'

export type GenerateAccessTokenInput = {
  user: AuthenticatedUser
}

export interface TokenServiceContract {
  generateAccessToken(input: GenerateAccessTokenInput): Promise<string>

  verify(token: string): Promise<AuthenticatedUser>
}
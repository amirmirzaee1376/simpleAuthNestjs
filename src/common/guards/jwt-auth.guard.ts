import {
  CanActivate,
  ExecutionContext,
  Inject,
  Injectable,
} from '@nestjs/common'
import type { Request } from 'express'

import { ACCESS_TOKEN_SERVICE } from '../constants/injection-tokens'
import { UnauthorizedError } from '../errors/unauthorized.error'
import type { AuthenticatedUser } from '../interfaces/jwt-payload.interface'

type AccessTokenVerifier = {
  verify(token: string): Promise<AuthenticatedUser>
}

type RequestWithUser = Request & {
  user?: AuthenticatedUser
}

@Injectable()
export class JwtAuthGuard implements CanActivate {
  constructor(
    @Inject(ACCESS_TOKEN_SERVICE)
    private readonly accessTokenService: AccessTokenVerifier
  ) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const request = context.switchToHttp().getRequest<RequestWithUser>()

    const token = this.extractBearerToken(request)

    if (!token) {
      throw new UnauthorizedError('Missing access token')
    }

    request.user = await this.accessTokenService.verify(token)

    return true
  }

  private extractBearerToken(request: Request): string | null {
    const authorizationHeader = request.headers.authorization

    if (!authorizationHeader) {
      return null
    }

    const [scheme, token] = authorizationHeader.split(' ')

    if (scheme !== 'Bearer' || !token) {
      return null
    }

    return token
  }
}
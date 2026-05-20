import { Injectable } from '@nestjs/common'
import {
  JwtService,
  type JwtSignOptions,
} from '@nestjs/jwt'

import { EnvService } from '../../../../config/env.service'
import { UnauthorizedError } from '../../../../common/errors/unauthorized.error'
import type {
  AccessTokenPayload,
  AuthenticatedUser,
} from '../../../../common/interfaces/jwt-payload.interface'
import type {
  GenerateAccessTokenInput,
  TokenServiceContract,
} from '../../application/contracts/token-service.contract'

@Injectable()
export class JwtAccessTokenService implements TokenServiceContract {
  constructor(
    private readonly jwtService: JwtService,
    private readonly envService: EnvService
  ) {}

  async generateAccessToken(
    input: GenerateAccessTokenInput
  ): Promise<string> {
    const payload: AccessTokenPayload = {
      sub: input.user.id,
      email: input.user.email,
      username: input.user.username,
    }

    const signOptions: JwtSignOptions = {
      secret: this.envService.jwtSecret,
      expiresIn: this.envService
        .jwtExpiresIn as NonNullable<JwtSignOptions['expiresIn']>,
    }

    return this.jwtService.signAsync(payload, signOptions)
  }

  async verify(token: string): Promise<AuthenticatedUser> {
    try {
      const payload =
        await this.jwtService.verifyAsync<Record<string, unknown>>(token, {
          secret: this.envService.jwtSecret,
        })

      if (!this.isAccessTokenPayload(payload)) {
        throw new UnauthorizedError('Invalid access token')
      }

      return {
        id: payload.sub,
        email: payload.email,
        username: payload.username,
      }
    } catch (error) {
      if (error instanceof UnauthorizedError) {
        throw error
      }

      throw new UnauthorizedError('Invalid or expired access token')
    }
  }

  private isAccessTokenPayload(
    payload: unknown
  ): payload is AccessTokenPayload {
    if (typeof payload !== 'object' || payload === null) {
      return false
    }

    const candidate = payload as Record<string, unknown>

    return (
      typeof candidate.sub === 'string' &&
      typeof candidate.email === 'string' &&
      typeof candidate.username === 'string'
    )
  }
}
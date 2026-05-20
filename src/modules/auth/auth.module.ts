import { Module } from '@nestjs/common'
import { JwtModule } from '@nestjs/jwt'

import { DatabaseModule } from '../../database/database.module'
import {
  ACCESS_TOKEN_SERVICE,
  PASSWORD_HASHER,
  USER_REPOSITORY,
} from '../../common/constants/injection-tokens'
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard'

import { AuthController } from './presentation/auth.controller'

import { RegisterUseCase } from './application/use-cases/register.use-case'
import { LoginUseCase } from './application/use-cases/login.use-case'
import { GetCurrentUserUseCase } from './application/use-cases/get-current-user.use-case'

import type { UserRepositoryContract } from './application/contracts/user-repository.contract'
import type { PasswordHasherContract } from './application/contracts/password-hasher.contract'
import type { TokenServiceContract } from './application/contracts/token-service.contract'

import { DrizzleUserRepository } from './infrastructure/repositories/drizzle-user.repository'
import { BcryptPasswordHasherService } from './infrastructure/security/bcrypt-password-hasher.service'
import { JwtAccessTokenService } from './infrastructure/security/jwt-access-token.service'

@Module({
  imports: [DatabaseModule, JwtModule.register({})],
  controllers: [AuthController],
  providers: [
    JwtAuthGuard,

    {
      provide: USER_REPOSITORY,
      useClass: DrizzleUserRepository,
    },
    {
      provide: PASSWORD_HASHER,
      useClass: BcryptPasswordHasherService,
    },
    {
      provide: ACCESS_TOKEN_SERVICE,
      useClass: JwtAccessTokenService,
    },

    {
      provide: RegisterUseCase,
      useFactory: (
        userRepository: UserRepositoryContract,
        passwordHasher: PasswordHasherContract,
        tokenService: TokenServiceContract
      ): RegisterUseCase => {
        return new RegisterUseCase(
          userRepository,
          passwordHasher,
          tokenService
        )
      },
      inject: [
        USER_REPOSITORY,
        PASSWORD_HASHER,
        ACCESS_TOKEN_SERVICE,
      ],
    },

    {
      provide: LoginUseCase,
      useFactory: (
        userRepository: UserRepositoryContract,
        passwordHasher: PasswordHasherContract,
        tokenService: TokenServiceContract
      ): LoginUseCase => {
        return new LoginUseCase(
          userRepository,
          passwordHasher,
          tokenService
        )
      },
      inject: [
        USER_REPOSITORY,
        PASSWORD_HASHER,
        ACCESS_TOKEN_SERVICE,
      ],
    },

    {
      provide: GetCurrentUserUseCase,
      useFactory: (
        userRepository: UserRepositoryContract
      ): GetCurrentUserUseCase => {
        return new GetCurrentUserUseCase(userRepository)
      },
      inject: [USER_REPOSITORY],
    },
  ],
  exports: [JwtAuthGuard, ACCESS_TOKEN_SERVICE],
})
export class AuthModule {}
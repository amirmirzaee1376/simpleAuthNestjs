import { UnauthorizedError } from '../../../../common/errors/unauthorized.error'
import type { AuthenticatedUser } from '../../../../common/interfaces/jwt-payload.interface'
import type { PublicUserEntity } from '../../domain/entities/user.entity'
import { toPublicUser } from '../../domain/mappers/public-user.mapper'
import type { PasswordHasherContract } from '../contracts/password-hasher.contract'
import type { TokenServiceContract } from '../contracts/token-service.contract'
import type { UserRepositoryContract } from '../contracts/user-repository.contract'

export type LoginUseCaseInput = {
  identifier: string
  password: string
}

export type LoginUseCaseResult = {
  message: string
  data: {
    user: PublicUserEntity
    accessToken: string
  }
}

export class LoginUseCase {
  constructor(
    private readonly userRepository: UserRepositoryContract,
    private readonly passwordHasher: PasswordHasherContract,
    private readonly tokenService: TokenServiceContract
  ) {}

  async execute(input: LoginUseCaseInput): Promise<LoginUseCaseResult> {
    const user = await this.userRepository.findByIdentifier(input.identifier)

    if (!user) {
      throw new UnauthorizedError('Invalid credentials')
    }

    const passwordMatches = await this.passwordHasher.compare(
      input.password,
      user.passwordHash
    )

    if (!passwordMatches) {
      throw new UnauthorizedError('Invalid credentials')
    }

    const authenticatedUser: AuthenticatedUser = {
      id: user.id,
      email: user.email,
      username: user.username,
    }

    const accessToken = await this.tokenService.generateAccessToken({
      user: authenticatedUser,
    })

    return {
      message: 'User logged in successfully',
      data: {
        user: toPublicUser(user),
        accessToken,
      },
    }
  }
}
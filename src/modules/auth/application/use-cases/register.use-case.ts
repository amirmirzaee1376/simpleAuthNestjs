import { ConflictError } from '../../../../common/errors/conflict.error'
import type { AuthenticatedUser } from '../../../../common/interfaces/jwt-payload.interface'
import type { PublicUserEntity } from '../../domain/entities/user.entity'
import { toPublicUser } from '../../domain/mappers/public-user.mapper'
import type { PasswordHasherContract } from '../contracts/password-hasher.contract'
import type { TokenServiceContract } from '../contracts/token-service.contract'
import type { UserRepositoryContract } from '../contracts/user-repository.contract'

export type RegisterUseCaseInput = {
  email: string
  username: string
  password: string
  firstName?: string
  lastName?: string
}

export type RegisterUseCaseResult = {
  message: string
  data: {
    user: PublicUserEntity
    accessToken: string
  }
}

export class RegisterUseCase {
  constructor(
    private readonly userRepository: UserRepositoryContract,
    private readonly passwordHasher: PasswordHasherContract,
    private readonly tokenService: TokenServiceContract
  ) {}

  async execute(input: RegisterUseCaseInput): Promise<RegisterUseCaseResult> {
    const existingUser = await this.userRepository.findByEmailOrUsername(
      input.email,
      input.username
    )

    if (existingUser) {
      throw new ConflictError('Email or username already exists')
    }

    const passwordHash = await this.passwordHasher.hash(input.password)

    const createdUser = await this.userRepository.create({
      email: input.email,
      username: input.username,
      passwordHash,
      firstName: input.firstName ?? null,
      lastName: input.lastName ?? null,
    })

    const authenticatedUser: AuthenticatedUser = {
      id: createdUser.id,
      email: createdUser.email,
      username: createdUser.username,
    }

    const accessToken = await this.tokenService.generateAccessToken({
      user: authenticatedUser,
    })

    return {
      message: 'User registered successfully',
      data: {
        user: toPublicUser(createdUser),
        accessToken,
      },
    }
  }
}
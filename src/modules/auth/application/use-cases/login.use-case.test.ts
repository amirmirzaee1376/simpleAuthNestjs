import {
  beforeEach,
  describe,
  expect,
  it,
  vi,
} from 'vitest'

import { UnauthorizedError } from '../../../../common/errors/unauthorized.error'
import type { UserEntity } from '../../domain/entities/user.entity'
import type { PasswordHasherContract } from '../contracts/password-hasher.contract'
import type { TokenServiceContract } from '../contracts/token-service.contract'
import type { UserRepositoryContract } from '../contracts/user-repository.contract'
import { LoginUseCase } from './login.use-case'

const createUserEntity = (
  overrides: Partial<UserEntity> = {}
): UserEntity => {
  return {
    id: 'user-id-1',
    email: 'test@example.com',
    username: 'testuser',
    passwordHash: 'hashed-password',
    firstName: 'Amir',
    lastName: 'Test',
    createdAt: new Date('2026-01-01T00:00:00.000Z'),
    updatedAt: new Date('2026-01-01T00:00:00.000Z'),
    ...overrides,
  }
}

describe('LoginUseCase', () => {
  let userRepository: UserRepositoryContract
  let passwordHasher: PasswordHasherContract
  let tokenService: TokenServiceContract
  let loginUseCase: LoginUseCase

  beforeEach(() => {
    userRepository = {
      findById: vi.fn<UserRepositoryContract['findById']>(),
      findByIdentifier:
        vi.fn<UserRepositoryContract['findByIdentifier']>(),
      findByEmailOrUsername:
        vi.fn<UserRepositoryContract['findByEmailOrUsername']>(),
      create: vi.fn<UserRepositoryContract['create']>(),
    }

    passwordHasher = {
      hash: vi.fn<PasswordHasherContract['hash']>(),
      compare: vi.fn<PasswordHasherContract['compare']>(),
    }

    tokenService = {
      generateAccessToken:
        vi.fn<TokenServiceContract['generateAccessToken']>(),
      verify: vi.fn<TokenServiceContract['verify']>(),
    }

    loginUseCase = new LoginUseCase(
      userRepository,
      passwordHasher,
      tokenService
    )
  })

  it('should login user and return public user with access token', async () => {
    const user = createUserEntity()

    vi.mocked(userRepository.findByIdentifier).mockResolvedValue(user)
    vi.mocked(passwordHasher.compare).mockResolvedValue(true)
    vi.mocked(tokenService.generateAccessToken).mockResolvedValue(
      'access-token'
    )

    const result = await loginUseCase.execute({
      identifier: 'test@example.com',
      password: 'password123',
    })

    expect(userRepository.findByIdentifier).toHaveBeenCalledWith(
      'test@example.com'
    )

    expect(passwordHasher.compare).toHaveBeenCalledWith(
      'password123',
      user.passwordHash
    )

    expect(tokenService.generateAccessToken).toHaveBeenCalledWith({
      user: {
        id: user.id,
        email: user.email,
        username: user.username,
      },
    })

    expect(result).toEqual({
      message: 'User logged in successfully',
      data: {
        user: {
          id: user.id,
          email: user.email,
          username: user.username,
          firstName: user.firstName,
          lastName: user.lastName,
          createdAt: user.createdAt,
          updatedAt: user.updatedAt,
        },
        accessToken: 'access-token',
      },
    })

    expect(result.data.user).not.toHaveProperty('passwordHash')
  })

  it('should throw UnauthorizedError when user is not found', async () => {
    vi.mocked(userRepository.findByIdentifier).mockResolvedValue(null)

    await expect(
      loginUseCase.execute({
        identifier: 'notfound@example.com',
        password: 'password123',
      })
    ).rejects.toBeInstanceOf(UnauthorizedError)

    expect(userRepository.findByIdentifier).toHaveBeenCalledWith(
      'notfound@example.com'
    )

    expect(passwordHasher.compare).not.toHaveBeenCalled()
    expect(tokenService.generateAccessToken).not.toHaveBeenCalled()
  })

  it('should throw UnauthorizedError when password is invalid', async () => {
    const user = createUserEntity()

    vi.mocked(userRepository.findByIdentifier).mockResolvedValue(user)
    vi.mocked(passwordHasher.compare).mockResolvedValue(false)

    await expect(
      loginUseCase.execute({
        identifier: 'test@example.com',
        password: 'wrongpassword',
      })
    ).rejects.toBeInstanceOf(UnauthorizedError)

    expect(passwordHasher.compare).toHaveBeenCalledWith(
      'wrongpassword',
      user.passwordHash
    )

    expect(tokenService.generateAccessToken).not.toHaveBeenCalled()
  })
})
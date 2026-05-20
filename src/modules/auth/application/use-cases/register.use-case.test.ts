import {
  beforeEach,
  describe,
  expect,
  it,
  vi,
} from 'vitest'

import { ConflictError } from '../../../../common/errors/conflict.error'
import type { UserEntity } from '../../domain/entities/user.entity'
import type { PasswordHasherContract } from '../contracts/password-hasher.contract'
import type { TokenServiceContract } from '../contracts/token-service.contract'
import type { UserRepositoryContract } from '../contracts/user-repository.contract'
import { RegisterUseCase } from './register.use-case'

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

describe('RegisterUseCase', () => {
  let userRepository: UserRepositoryContract
  let passwordHasher: PasswordHasherContract
  let tokenService: TokenServiceContract
  let registerUseCase: RegisterUseCase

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

    registerUseCase = new RegisterUseCase(
      userRepository,
      passwordHasher,
      tokenService
    )
  })

  it('should register a new user and return public user with access token', async () => {
    const createdUser = createUserEntity()

    vi.mocked(userRepository.findByEmailOrUsername).mockResolvedValue(
      null
    )
    vi.mocked(passwordHasher.hash).mockResolvedValue('hashed-password')
    vi.mocked(userRepository.create).mockResolvedValue(createdUser)
    vi.mocked(tokenService.generateAccessToken).mockResolvedValue(
      'access-token'
    )

    const result = await registerUseCase.execute({
      email: 'test@example.com',
      username: 'testuser',
      password: 'password123',
      firstName: 'Amir',
      lastName: 'Test',
    })

    expect(userRepository.findByEmailOrUsername).toHaveBeenCalledWith(
      'test@example.com',
      'testuser'
    )

    expect(passwordHasher.hash).toHaveBeenCalledWith('password123')

    expect(userRepository.create).toHaveBeenCalledWith({
      email: 'test@example.com',
      username: 'testuser',
      passwordHash: 'hashed-password',
      firstName: 'Amir',
      lastName: 'Test',
    })

    expect(tokenService.generateAccessToken).toHaveBeenCalledWith({
      user: {
        id: createdUser.id,
        email: createdUser.email,
        username: createdUser.username,
      },
    })

    expect(result).toEqual({
      message: 'User registered successfully',
      data: {
        user: {
          id: createdUser.id,
          email: createdUser.email,
          username: createdUser.username,
          firstName: createdUser.firstName,
          lastName: createdUser.lastName,
          createdAt: createdUser.createdAt,
          updatedAt: createdUser.updatedAt,
        },
        accessToken: 'access-token',
      },
    })

    expect(result.data.user).not.toHaveProperty('passwordHash')
  })

  it('should convert missing firstName and lastName to null before creating user', async () => {
    const createdUser = createUserEntity({
      firstName: null,
      lastName: null,
    })

    vi.mocked(userRepository.findByEmailOrUsername).mockResolvedValue(
      null
    )
    vi.mocked(passwordHasher.hash).mockResolvedValue('hashed-password')
    vi.mocked(userRepository.create).mockResolvedValue(createdUser)
    vi.mocked(tokenService.generateAccessToken).mockResolvedValue(
      'access-token'
    )

    await registerUseCase.execute({
      email: 'test@example.com',
      username: 'testuser',
      password: 'password123',
    })

    expect(userRepository.create).toHaveBeenCalledWith({
      email: 'test@example.com',
      username: 'testuser',
      passwordHash: 'hashed-password',
      firstName: null,
      lastName: null,
    })
  })

  it('should throw ConflictError when email or username already exists', async () => {
    const existingUser = createUserEntity()

    vi.mocked(userRepository.findByEmailOrUsername).mockResolvedValue(
      existingUser
    )

    await expect(
      registerUseCase.execute({
        email: 'test@example.com',
        username: 'testuser',
        password: 'password123',
      })
    ).rejects.toBeInstanceOf(ConflictError)

    expect(passwordHasher.hash).not.toHaveBeenCalled()
    expect(userRepository.create).not.toHaveBeenCalled()
    expect(tokenService.generateAccessToken).not.toHaveBeenCalled()
  })
})
import {
  beforeEach,
  describe,
  expect,
  it,
  vi,
} from 'vitest'

import { NotFoundError } from '../../../../common/errors/not-found.error'
import type { UserEntity } from '../../domain/entities/user.entity'
import type { UserRepositoryContract } from '../contracts/user-repository.contract'
import { GetCurrentUserUseCase } from './get-current-user.use-case'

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

describe('GetCurrentUserUseCase', () => {
  let userRepository: UserRepositoryContract
  let getCurrentUserUseCase: GetCurrentUserUseCase

  beforeEach(() => {
    userRepository = {
      findById: vi.fn<UserRepositoryContract['findById']>(),
      findByIdentifier:
        vi.fn<UserRepositoryContract['findByIdentifier']>(),
      findByEmailOrUsername:
        vi.fn<UserRepositoryContract['findByEmailOrUsername']>(),
      create: vi.fn<UserRepositoryContract['create']>(),
    }

    getCurrentUserUseCase = new GetCurrentUserUseCase(userRepository)
  })

  it('should return current public user', async () => {
    const user = createUserEntity()

    vi.mocked(userRepository.findById).mockResolvedValue(user)

    const result = await getCurrentUserUseCase.execute({
      userId: user.id,
    })

    expect(userRepository.findById).toHaveBeenCalledWith(user.id)

    expect(result).toEqual({
      message: 'Current user fetched successfully',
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
      },
    })

    expect(result.data.user).not.toHaveProperty('passwordHash')
  })

  it('should throw NotFoundError when user does not exist', async () => {
    vi.mocked(userRepository.findById).mockResolvedValue(null)

    await expect(
      getCurrentUserUseCase.execute({
        userId: 'missing-user-id',
      })
    ).rejects.toBeInstanceOf(NotFoundError)
  })
})
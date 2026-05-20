import { NotFoundError } from '../../../../common/errors/not-found.error'
import type { PublicUserEntity } from '../../domain/entities/user.entity'
import { toPublicUser } from '../../domain/mappers/public-user.mapper'
import type { UserRepositoryContract } from '../contracts/user-repository.contract'

export type GetCurrentUserUseCaseInput = {
  userId: string
}

export type GetCurrentUserUseCaseResult = {
  message: string
  data: {
    user: PublicUserEntity
  }
}

export class GetCurrentUserUseCase {
  constructor(private readonly userRepository: UserRepositoryContract) {}

  async execute(
    input: GetCurrentUserUseCaseInput
  ): Promise<GetCurrentUserUseCaseResult> {
    const user = await this.userRepository.findById(input.userId)

    if (!user) {
      throw new NotFoundError('User not found')
    }

    return {
      message: 'Current user fetched successfully',
      data: {
        user: toPublicUser(user),
      },
    }
  }
}
import type { UserEntity } from '../../domain/entities/user.entity'

export type CreateUserData = {
  email: string
  username: string
  passwordHash: string
  firstName: string | null
  lastName: string | null
}

export interface UserRepositoryContract {
  findById(id: string): Promise<UserEntity | null>

  findByIdentifier(identifier: string): Promise<UserEntity | null>

  findByEmailOrUsername(
    email: string,
    username: string
  ): Promise<UserEntity | null>

  create(data: CreateUserData): Promise<UserEntity>
}
import type {
  PublicUserEntity,
  UserEntity,
} from '../entities/user.entity'

export const toPublicUser = (user: UserEntity): PublicUserEntity => {
  return {
    id: user.id,
    email: user.email,
    username: user.username,
    firstName: user.firstName,
    lastName: user.lastName,
    createdAt: user.createdAt,
    updatedAt: user.updatedAt,
  }
}
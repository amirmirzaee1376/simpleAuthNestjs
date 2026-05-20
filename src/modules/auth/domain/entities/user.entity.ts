export type UserEntity = {
  id: string
  email: string
  username: string
  passwordHash: string
  firstName: string | null
  lastName: string | null
  createdAt: Date
  updatedAt: Date
}

export type PublicUserEntity = Omit<UserEntity, 'passwordHash'>
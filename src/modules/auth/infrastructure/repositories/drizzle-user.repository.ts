import { Inject, Injectable } from '@nestjs/common'
import { eq, or } from 'drizzle-orm'

import { DRIZZLE_DB } from '../../../../database/database.constants'
import type { AppDatabase } from '../../../../database/database.service'
import {
  users,
  type UserRecord,
} from '../../../../database/schema'
import type { UserEntity } from '../../domain/entities/user.entity'
import type {
  CreateUserData,
  UserRepositoryContract,
} from '../../application/contracts/user-repository.contract'

@Injectable()
export class DrizzleUserRepository implements UserRepositoryContract {
  constructor(
    @Inject(DRIZZLE_DB)
    private readonly db: AppDatabase
  ) {}

  async findById(id: string): Promise<UserEntity | null> {
    const user = await this.db.query.users.findFirst({
      where: eq(users.id, id),
    })

    return user ? this.toEntity(user) : null
  }

  async findByIdentifier(identifier: string): Promise<UserEntity | null> {
    const user = await this.db.query.users.findFirst({
      where: or(
        eq(users.email, identifier),
        eq(users.username, identifier)
      ),
    })

    return user ? this.toEntity(user) : null
  }

  async findByEmailOrUsername(
    email: string,
    username: string
  ): Promise<UserEntity | null> {
    const user = await this.db.query.users.findFirst({
      where: or(
        eq(users.email, email),
        eq(users.username, username)
      ),
    })

    return user ? this.toEntity(user) : null
  }

  async create(data: CreateUserData): Promise<UserEntity> {
    const [createdUser] = await this.db
      .insert(users)
      .values({
        email: data.email,
        username: data.username,
        passwordHash: data.passwordHash,
        firstName: data.firstName,
        lastName: data.lastName,
      })
      .returning()

    if (!createdUser) {
      throw new Error('Failed to create user')
    }

    return this.toEntity(createdUser)
  }

  private toEntity(user: UserRecord): UserEntity {
    return {
      id: user.id,
      email: user.email,
      username: user.username,
      passwordHash: user.passwordHash,
      firstName: user.firstName,
      lastName: user.lastName,
      createdAt: user.createdAt,
      updatedAt: user.updatedAt,
    }
  }
}
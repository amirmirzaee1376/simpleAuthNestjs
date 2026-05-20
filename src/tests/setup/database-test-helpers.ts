import type { INestApplication } from '@nestjs/common'
import bcrypt from 'bcrypt'
import { sql } from 'drizzle-orm'

import { DRIZZLE_DB } from '../../database/database.constants'
import type { AppDatabase } from '../../database/database.service'
import {
  users,
  type UserRecord,
} from '../../database/schema'

type CreateTestUserInput = {
  email?: string
  username?: string
  password?: string
  firstName?: string | null
  lastName?: string | null
}

type CreatedTestUser = {
  user: UserRecord
  password: string
}

const createUniqueValue = (prefix: string): string => {
  return `${prefix}-${Date.now()}-${Math.random()
    .toString(36)
    .slice(2)}`
}

export const getTestDatabase = (
  app: INestApplication
): AppDatabase => {
  return app.get<AppDatabase>(DRIZZLE_DB, {
    strict: false,
  })
}

export const cleanupDatabase = async (
  db: AppDatabase
): Promise<void> => {
  await db.execute(sql`TRUNCATE TABLE ${users} RESTART IDENTITY CASCADE`)
}

export const createTestUser = async (
  db: AppDatabase,
  input: CreateTestUserInput = {}
): Promise<CreatedTestUser> => {
  const password = input.password ?? 'password123'
  const passwordHash = await bcrypt.hash(password, 10)

  const [createdUser] = await db
    .insert(users)
    .values({
      email:
        input.email ??
        `${createUniqueValue('test')}@example.com`,
      username:
        input.username ?? createUniqueValue('testuser'),
      passwordHash,
      firstName: input.firstName ?? null,
      lastName: input.lastName ?? null,
    })
    .returning()

  if (!createdUser) {
    throw new Error('Failed to create test user')
  }

  return {
    user: createdUser,
    password,
  }
}
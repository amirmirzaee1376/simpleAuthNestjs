import {
  pgTable,
  timestamp,
  uuid,
  varchar,
} from 'drizzle-orm/pg-core'

export const users = pgTable('users', {
  id: uuid('id').defaultRandom().primaryKey(),

  email: varchar('email', { length: 255 }).notNull().unique(),

  username: varchar('username', { length: 30 }).notNull().unique(),

  passwordHash: varchar('password_hash', { length: 255 }).notNull(),

  firstName: varchar('first_name', { length: 50 }),

  lastName: varchar('last_name', { length: 50 }),

  createdAt: timestamp('created_at', {
    withTimezone: true,
  })
    .notNull()
    .defaultNow(),

  updatedAt: timestamp('updated_at', {
    withTimezone: true,
  })
    .notNull()
    .defaultNow(),
})

export type UserRecord = typeof users.$inferSelect

export type NewUserRecord = typeof users.$inferInsert
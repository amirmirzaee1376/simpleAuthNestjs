import { Module } from '@nestjs/common'
import type { Pool } from 'pg'

import { EnvModule } from '../config/env.module'
import {
  DRIZZLE_DB,
  POSTGRES_POOL,
} from './database.constants'
import {
  DatabaseService,
  type AppDatabase,
} from './database.service'

@Module({
  imports: [EnvModule],
  providers: [
    DatabaseService,
    {
      provide: POSTGRES_POOL,
      useFactory: (databaseService: DatabaseService): Pool => {
        return databaseService.pgPool
      },
      inject: [DatabaseService],
    },
    {
      provide: DRIZZLE_DB,
      useFactory: (databaseService: DatabaseService): AppDatabase => {
        return databaseService.db
      },
      inject: [DatabaseService],
    },
  ],
  exports: [DatabaseService, POSTGRES_POOL, DRIZZLE_DB],
})
export class DatabaseModule {}
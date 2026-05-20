import {
  Injectable,
  OnModuleDestroy,
} from '@nestjs/common'
import {
  drizzle,
  type NodePgDatabase,
} from 'drizzle-orm/node-postgres'
import { Pool } from 'pg'

import { EnvService } from '../config/env.service'
import * as schema from './schema'

export type AppDatabase = NodePgDatabase<typeof schema>

@Injectable()
export class DatabaseService implements OnModuleDestroy {
  private readonly pool: Pool

  private readonly database: AppDatabase

  constructor(private readonly envService: EnvService) {
    this.pool = new Pool({
      connectionString: this.envService.databaseUrl,
    })

    this.database = drizzle(this.pool, {
      schema,
    })
  }

  get db(): AppDatabase {
    return this.database
  }

  get pgPool(): Pool {
    return this.pool
  }

  async onModuleDestroy(): Promise<void> {
    await this.pool.end()
  }
}
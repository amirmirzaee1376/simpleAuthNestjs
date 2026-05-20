import { Module } from '@nestjs/common'
import { APP_FILTER } from '@nestjs/core'

import { GlobalExceptionFilter } from './common/filters/global-exception.filter'
import { EnvModule } from './config/env.module'
import { DatabaseModule } from './database/database.module'
import { HealthModule } from './health/health.module'
import { AuthModule } from './modules/auth/auth.module'

@Module({
  imports: [EnvModule, DatabaseModule, HealthModule, AuthModule],
  providers: [
    {
      provide: APP_FILTER,
      useClass: GlobalExceptionFilter,
    },
  ],
})
export class AppModule {}
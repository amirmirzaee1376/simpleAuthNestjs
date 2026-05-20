import { Injectable } from '@nestjs/common'
import { config as loadDotEnv } from 'dotenv'

import { envSchema } from './env.schema'
import type {
  AppStage,
  EnvVariables,
  NodeEnv,
} from './env.types'

const appStage = process.env.APP_STAGE ?? 'dev'

loadDotEnv({
  path: appStage === 'test' ? '.env.test' : '.env',
})

const { value, error } = envSchema.validate(process.env, {
  abortEarly: false,
  convert: true,
  stripUnknown: true,
})

if (error) {
  const fieldErrors = error.details.reduce<Record<string, string[]>>(
    (errors, detail) => {
      const key = detail.path.join('.') || 'env'

      if (!errors[key]) {
        errors[key] = []
      }

      errors[key].push(detail.message)

      return errors
    },
    {}
  )

  console.error('Invalid environment variables')
  console.error(JSON.stringify(fieldErrors, null, 2))

  process.exit(1)
}

const env = value as EnvVariables

@Injectable()
export class EnvService {
  get nodeEnv(): NodeEnv {
    return env.NODE_ENV
  }

  get appStage(): AppStage {
    return env.APP_STAGE
  }

  get port(): number {
    return env.PORT
  }

  get databaseUrl(): string {
    return env.DATABASE_URL
  }

  get jwtSecret(): string {
    return env.JWT_SECRET
  }

  get jwtExpiresIn(): string {
    return env.JWT_EXPIRES_IN
  }

  get bcryptRounds(): number {
    return env.BCRYPT_ROUNDS
  }

  get allowedOrigins(): string[] {
    return env.ALLOWED_ORIGINS.split(',')
      .map((origin) => origin.trim())
      .filter(Boolean)
  }

  get isDevelopment(): boolean {
    return env.APP_STAGE === 'dev'
  }

  get isTesting(): boolean {
    return env.APP_STAGE === 'test'
  }

  get isProduction(): boolean {
    return env.APP_STAGE === 'production'
  }
}
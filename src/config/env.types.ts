export type NodeEnv = 'development' | 'test' | 'production'

export type AppStage = 'dev' | 'test' | 'production'

export type EnvVariables = {
  NODE_ENV: NodeEnv
  APP_STAGE: AppStage
  PORT: number
  DATABASE_URL: string
  JWT_SECRET: string
  JWT_EXPIRES_IN: string
  BCRYPT_ROUNDS: number
  ALLOWED_ORIGINS: string
}
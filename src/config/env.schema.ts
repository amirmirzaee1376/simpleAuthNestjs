import Joi from 'joi'

import type { EnvVariables } from './env.types'

export const envSchema = Joi.object<EnvVariables>({
  NODE_ENV: Joi.string()
    .valid('development', 'test', 'production')
    .default('development'),

  APP_STAGE: Joi.string()
    .valid('dev', 'test', 'production')
    .default('dev'),

  PORT: Joi.number().positive().default(3000),

  DATABASE_URL: Joi.string()
    .uri({
      scheme: ['postgresql', 'postgres'],
    })
    .required()
    .messages({
      'any.required': 'DATABASE_URL is required',
      'string.uri': 'DATABASE_URL must be a valid PostgreSQL connection URL',
    }),

  JWT_SECRET: Joi.string()
    .min(32)
    .required()
    .messages({
      'any.required': 'JWT_SECRET is required',
      'string.min': 'JWT_SECRET must be at least 32 characters long',
    }),

  JWT_EXPIRES_IN: Joi.string().default('7d'),

  BCRYPT_ROUNDS: Joi.number()
    .integer()
    .min(10)
    .max(20)
    .default(12),

  ALLOWED_ORIGINS: Joi.string()
    .default('http://localhost:3000,http://localhost:5173'),
}).unknown(true)
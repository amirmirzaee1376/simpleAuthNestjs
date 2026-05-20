import Joi from 'joi'

import type { LoginDto } from '../dto/login.dto'

export const loginSchema: Joi.ObjectSchema<LoginDto> = Joi.object<LoginDto>({
  identifier: Joi.string()
    .trim()
    .lowercase()
    .min(3)
    .max(255)
    .required()
    .messages({
      'string.base': 'Email or username must be a string',
      'string.empty': 'Email or username is required',
      'string.min': 'Email or username must be at least 3 characters long',
      'string.max': 'Email or username must be at most 255 characters long',
      'any.required': 'Email or username is required',
    }),

  password: Joi.string()
    .min(8)
    .max(100)
    .required()
    .messages({
      'string.base': 'Password must be a string',
      'string.empty': 'Password is required',
      'string.min': 'Password must be at least 8 characters long',
      'string.max': 'Password must be at most 100 characters long',
      'any.required': 'Password is required',
    }),
})
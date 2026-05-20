import Joi from 'joi'

import type { RegisterDto } from '../dto/register.dto'

export const registerSchema: Joi.ObjectSchema<RegisterDto> =
  Joi.object<RegisterDto>({
    email: Joi.string()
      .trim()
      .lowercase()
      .email({
        tlds: {
          allow: false,
        },
      })
      .required()
      .messages({
        'string.base': 'Email must be a string',
        'string.empty': 'Email is required',
        'string.email': 'Invalid email address',
        'any.required': 'Email is required',
      }),

    username: Joi.string()
      .trim()
      .lowercase()
      .pattern(/^[a-z0-9_]+$/)
      .min(3)
      .max(30)
      .required()
      .messages({
        'string.base': 'Username must be a string',
        'string.empty': 'Username is required',
        'string.pattern.base':
          'Username can only contain lowercase letters, numbers, and underscores',
        'string.min': 'Username must be at least 3 characters long',
        'string.max': 'Username must be at most 30 characters long',
        'any.required': 'Username is required',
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

    firstName: Joi.string()
      .trim()
      .min(1)
      .max(50)
      .optional()
      .messages({
        'string.base': 'First name must be a string',
        'string.empty': 'First name cannot be empty',
        'string.min': 'First name must be at least 1 character long',
        'string.max': 'First name must be at most 50 characters long',
      }),

    lastName: Joi.string()
      .trim()
      .min(1)
      .max(50)
      .optional()
      .messages({
        'string.base': 'Last name must be a string',
        'string.empty': 'Last name cannot be empty',
        'string.min': 'Last name must be at least 1 character long',
        'string.max': 'Last name must be at most 50 characters long',
      }),
  })
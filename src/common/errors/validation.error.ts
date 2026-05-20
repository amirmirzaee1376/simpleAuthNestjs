import { ApiError } from './api.error'

export type ValidationErrorDetails = Record<string, string[]>

export class ValidationError extends ApiError {
  constructor(
    message = 'Validation Error',
    details?: ValidationErrorDetails
  ) {
    super(message, {
      statusCode: 400,
      code: 'VALIDATION_ERROR',
      details,
    })
  }
}
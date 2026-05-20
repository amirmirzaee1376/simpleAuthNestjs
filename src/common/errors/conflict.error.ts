import { ApiError } from './api.error'

export class ConflictError extends ApiError {
  constructor(message = 'Conflict', details?: unknown) {
    super(message, {
      statusCode: 409,
      code: 'CONFLICT',
      details,
    })
  }
}
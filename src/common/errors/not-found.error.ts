import { ApiError } from './api.error'

export class NotFoundError extends ApiError {
  constructor(message = 'Resource not found', details?: unknown) {
    super(message, {
      statusCode: 404,
      code: 'NOT_FOUND',
      details,
    })
  }
}
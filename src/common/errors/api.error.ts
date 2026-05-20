export type ApiErrorOptions = {
  statusCode: number
  code: string
  details?: unknown
}

export class ApiError extends Error {
  readonly statusCode: number
  readonly code: string
  readonly details?: unknown
  readonly isOperational: boolean

  constructor(message: string, options: ApiErrorOptions) {
    super(message)

    this.name = this.constructor.name
    this.statusCode = options.statusCode
    this.code = options.code
    this.details = options.details
    this.isOperational = true

    Error.captureStackTrace?.(this, this.constructor)
  }
}
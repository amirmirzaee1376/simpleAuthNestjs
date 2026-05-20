import {
  ArgumentsHost,
  Catch,
  ExceptionFilter,
  HttpException,
  HttpStatus,
} from '@nestjs/common'
import type { Request, Response } from 'express'

import { EnvService } from '../../config/env.service'
import { ApiError } from '../errors/api.error'

type ErrorPayload = {
  message: string
  code: string
  statusCode: number
  path: string
  timestamp: string
  details?: unknown
  stack?: string
}

type ErrorResponseBody = {
  error: ErrorPayload
}

type NormalizedException = {
  statusCode: number
  message: string
  code: string
  details?: unknown
  stack?: string
}

@Catch()
export class GlobalExceptionFilter implements ExceptionFilter {
  constructor(private readonly envService: EnvService) {}

  catch(exception: unknown, host: ArgumentsHost): void {
    const context = host.switchToHttp()
    const response = context.getResponse<Response>()
    const request = context.getRequest<Request>()

    const normalizedException = this.normalizeException(exception)

    if (!this.envService.isTesting) {
      console.error(exception)
    }

    response
      .status(normalizedException.statusCode)
      .json(
        this.createErrorResponse(normalizedException, request.originalUrl)
      )
  }

  private normalizeException(exception: unknown): NormalizedException {
    if (exception instanceof ApiError) {
      return this.normalizeApiError(exception)
    }

    if (exception instanceof HttpException) {
      return this.normalizeHttpException(exception)
    }

    return this.normalizeUnknownException(exception)
  }

  private normalizeApiError(error: ApiError): NormalizedException {
    const normalized: NormalizedException = {
      statusCode: error.statusCode,
      message: error.message,
      code: error.code,
    }

    if (error.details !== undefined) {
      normalized.details = error.details
    }

    if (error.stack !== undefined) {
      normalized.stack = error.stack
    }

    return normalized
  }

  private normalizeHttpException(
    exception: HttpException
  ): NormalizedException {
    const statusCode = exception.getStatus()
    const exceptionResponse = exception.getResponse()

    const normalized: NormalizedException = {
      statusCode,
      message: this.extractHttpExceptionMessage(exceptionResponse),
      code: this.getHttpExceptionCode(statusCode),
    }

    const details = this.extractHttpExceptionDetails(exceptionResponse)

    if (details !== undefined) {
      normalized.details = details
    }

    if (exception.stack !== undefined) {
      normalized.stack = exception.stack
    }

    return normalized
  }

  private normalizeUnknownException(
    exception: unknown
  ): NormalizedException {
    const message =
      this.envService.isDevelopment && exception instanceof Error
        ? exception.message
        : 'Internal Server Error'

    const normalized: NormalizedException = {
      statusCode: HttpStatus.INTERNAL_SERVER_ERROR,
      message,
      code: 'INTERNAL_SERVER_ERROR',
    }

    if (exception instanceof Error && exception.stack !== undefined) {
      normalized.stack = exception.stack
    }

    return normalized
  }

  private createErrorResponse(
    exception: NormalizedException,
    path: string
  ): ErrorResponseBody {
    const errorPayload: ErrorPayload = {
      message: exception.message,
      code: exception.code,
      statusCode: exception.statusCode,
      path,
      timestamp: new Date().toISOString(),
    }

    if (exception.details !== undefined) {
      errorPayload.details = exception.details
    }

    if (this.envService.isDevelopment && exception.stack !== undefined) {
      errorPayload.stack = exception.stack
    }

    return {
      error: errorPayload,
    }
  }

  private extractHttpExceptionMessage(response: string | object): string {
    if (typeof response === 'string') {
      return response
    }

    if ('message' in response) {
      const message = response.message

      if (Array.isArray(message)) {
        return message.join(', ')
      }

      if (typeof message === 'string') {
        return message
      }
    }

    return 'HTTP Exception'
  }

  private extractHttpExceptionDetails(response: string | object): unknown {
    if (typeof response === 'string') {
      return undefined
    }

    if ('details' in response) {
      return response.details
    }

    if ('message' in response && Array.isArray(response.message)) {
      return {
        message: response.message,
      }
    }

    return undefined
  }

  private getHttpExceptionCode(statusCode: number): string {
    switch (statusCode) {
      case HttpStatus.BAD_REQUEST:
        return 'BAD_REQUEST'
      case HttpStatus.UNAUTHORIZED:
        return 'UNAUTHORIZED'
      case HttpStatus.FORBIDDEN:
        return 'FORBIDDEN'
      case HttpStatus.NOT_FOUND:
        return 'NOT_FOUND'
      case HttpStatus.CONFLICT:
        return 'CONFLICT'
      default:
        return 'HTTP_EXCEPTION'
    }
  }
}
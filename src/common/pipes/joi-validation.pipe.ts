import {
  ArgumentMetadata,
  Injectable,
  PipeTransform,
} from '@nestjs/common'
import type Joi from 'joi'

import {
  ValidationError,
  type ValidationErrorDetails,
} from '../errors/validation.error'

@Injectable()
export class JoiValidationPipe<TSchemaOutput>
  implements PipeTransform<unknown, TSchemaOutput>
{
  constructor(private readonly schema: Joi.ObjectSchema<TSchemaOutput>) {}

  transform(value: unknown, _metadata: ArgumentMetadata): TSchemaOutput {
    const { error, value: validatedValue } = this.schema.validate(value, {
      abortEarly: false,
      stripUnknown: true,
      convert: true,
    })

    if (error) {
      throw new ValidationError(
        'Validation Error',
        this.formatJoiErrors(error)
      )
    }

    return validatedValue as TSchemaOutput
  }

  private formatJoiErrors(error: Joi.ValidationError): ValidationErrorDetails {
    return error.details.reduce<ValidationErrorDetails>((errors, detail) => {
      const key = this.getErrorPath(detail)

      if (!errors[key]) {
        errors[key] = []
      }

      errors[key].push(detail.message)

      return errors
    }, {})
  }

  private getErrorPath(detail: Joi.ValidationErrorItem): string {
    if (detail.path.length === 0) {
      return 'body'
    }

    return detail.path.map(String).join('.')
  }
}
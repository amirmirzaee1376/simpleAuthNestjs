import {
  Body,
  Controller,
  Get,
  HttpCode,
  HttpStatus,
  Post,
  Req,
  UseGuards,
} from '@nestjs/common'

import { JwtAuthGuard } from '../../../common/guards/jwt-auth.guard'
import type { AuthenticatedRequest } from '../../../common/interfaces/authenticated-request.interface'
import { JoiValidationPipe } from '../../../common/pipes/joi-validation.pipe'
import type { LoginDto } from './dto/login.dto'
import type { RegisterDto } from './dto/register.dto'
import { loginSchema } from './validation/login.schema'
import { registerSchema } from './validation/register.schema'
import {
  LoginUseCase,
  type LoginUseCaseResult,
} from '../application/use-cases/login.use-case'
import {
  RegisterUseCase,
  type RegisterUseCaseResult,
} from '../application/use-cases/register.use-case'
import {
  GetCurrentUserUseCase,
  type GetCurrentUserUseCaseResult,
} from '../application/use-cases/get-current-user.use-case'

@Controller('auth')
export class AuthController {
  constructor(
    private readonly registerUseCase: RegisterUseCase,
    private readonly loginUseCase: LoginUseCase,
    private readonly getCurrentUserUseCase: GetCurrentUserUseCase
  ) {}

  @Post('register')
  register(
    @Body(new JoiValidationPipe<RegisterDto>(registerSchema))
    body: RegisterDto
  ): Promise<RegisterUseCaseResult> {
    return this.registerUseCase.execute(body)
  }

  @Post('login')
  @HttpCode(HttpStatus.OK)
  login(
    @Body(new JoiValidationPipe<LoginDto>(loginSchema))
    body: LoginDto
  ): Promise<LoginUseCaseResult> {
    return this.loginUseCase.execute(body)
  }

  @Get('me')
  @UseGuards(JwtAuthGuard)
  getCurrentUser(
    @Req() request: AuthenticatedRequest
  ): Promise<GetCurrentUserUseCaseResult> {
    return this.getCurrentUserUseCase.execute({
      userId: request.user.id,
    })
  }
}
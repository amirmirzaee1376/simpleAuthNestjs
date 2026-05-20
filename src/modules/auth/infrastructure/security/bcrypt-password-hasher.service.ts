import { Injectable } from '@nestjs/common'
import bcrypt from 'bcrypt'

import { EnvService } from '../../../../config/env.service'
import type { PasswordHasherContract } from '../../application/contracts/password-hasher.contract'

@Injectable()
export class BcryptPasswordHasherService
  implements PasswordHasherContract
{
  constructor(private readonly envService: EnvService) {}

  async hash(password: string): Promise<string> {
    return bcrypt.hash(password, this.envService.bcryptRounds)
  }

  async compare(
    password: string,
    passwordHash: string
  ): Promise<boolean> {
    return bcrypt.compare(password, passwordHash)
  }
}
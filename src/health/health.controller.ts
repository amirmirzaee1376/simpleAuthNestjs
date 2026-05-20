import { Controller, Get } from '@nestjs/common'

type HealthCheckResponse = {
  message: string
  status: 'ok'
  timestamp: string
}

@Controller('health')
export class HealthController {
  @Get()
  check(): HealthCheckResponse {
    return {
      message: 'OK',
      status: 'ok',
      timestamp: new Date().toISOString(),
    }
  }
}
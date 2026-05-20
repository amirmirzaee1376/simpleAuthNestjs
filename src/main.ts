import { NestFactory } from '@nestjs/core'
import helmet from 'helmet'

import { AppModule } from './app.module'
import { EnvService } from './config/env.service'

async function bootstrap(): Promise<void> {
  const app = await NestFactory.create(AppModule)

  const envService = app.get(EnvService)

  app.use(helmet())

  app.enableCors({
    origin: envService.allowedOrigins,
    credentials: true,
  })

  await app.listen(envService.port)

  console.log(`Server is running on port ${envService.port}`)
}

void bootstrap()
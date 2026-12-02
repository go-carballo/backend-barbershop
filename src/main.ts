import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { ValidationPipe } from '@nestjs/common';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import { ConfigService } from '@nestjs/config';
import { resolveListenPort } from './config/env/validation';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  const config = app.get(ConfigService);

  // Validated in src/config/env/validation.ts: CORS_ORIGINS is already a list of
  // absolute origins and PORT is already a positive integer.
  app.enableCors({
    origin: config.get<string[]>('CORS_ORIGINS'),
    credentials: true,
  });
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true,
      transform: true
    })
  );
  const swaggerConfig = new DocumentBuilder()
    .setTitle('BarberShop API')
    .setDescription('API documentation for BarberShop (NestJS 10)')
    .setVersion('1.0.0')
    .addBearerAuth()
    .build();
  
  const document = SwaggerModule.createDocument(app, swaggerConfig);

  SwaggerModule.setup('api', app, document, {
    swaggerOptions: {
      docExpansion: 'none',
      defaultModelsExpandDepth: -1,
      filter: true,
      showRequestDuration: true,
      persistAuthorization: true,
      tryItOutEnabled: false
    }
  });

  const port = resolveListenPort({
    port: config.get('PORT'),
    appPort: config.get('APP_PORT'),
  });

  await app.listen(port, '0.0.0.0');
}
void bootstrap();

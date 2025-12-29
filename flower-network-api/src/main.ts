import { NestFactory } from '@nestjs/core';
import { ValidationPipe, Logger } from '@nestjs/common';
import { SwaggerModule, DocumentBuilder } from '@nestjs/swagger';
import { ConfigService } from '@nestjs/config';
import { AppModule } from './app.module';
import { HttpExceptionFilter } from './common';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  const config = app.get(ConfigService);
  const logger = new Logger('Bootstrap');

  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      transform: true,
      forbidNonWhitelisted: true,
    }),
  );

  app.useGlobalFilters(new HttpExceptionFilter());

  const swaggerConfig = new DocumentBuilder()
    .setTitle('Flower Network API')
    .setDescription('API for managing flower shop operations')
    .setVersion('1.0')
    .addBearerAuth()
    .build();
  const document = SwaggerModule.createDocument(app, swaggerConfig);
  SwaggerModule.setup('api/docs', app, document);
  
  // Endpoint для получения OpenAPI JSON спецификации (для автогенерации клиента)
  app.getHttpAdapter().get('/api/openapi.json', (req, res) => {
    res.setHeader('Content-Type', 'application/json');
    res.send(document);
  });

  const corsOrigin = config.get<string>('CORS_ORIGIN');
  const nodeEnv = config.get<string>('NODE_ENV') ?? 'development';
  const isDev = nodeEnv === 'development';

  app.enableCors({
    origin: corsOrigin ?? (isDev ? true : false),
    credentials: true,
  });

  const port = Number(config.get('PORT') ?? 3001);
  await app.listen(port);

  logger.log(`Application is running on: http://localhost:${port}`);
  logger.log(`Swagger documentation: http://localhost:${port}/api/docs`);
}
void bootstrap();

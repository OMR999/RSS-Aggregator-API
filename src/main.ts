import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { ValidationPipe } from '@nestjs/common';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  app.useGlobalPipes(new ValidationPipe());
  // 2. Build the Swagger configuration options
  const config = new DocumentBuilder()
    .setTitle('RSS Aggregator API')
    .setDescription(
      'A modular, professional API for managing user subscriptions and tracking RSS feeds.',
    )
    .setVersion('1.0')
    .addBearerAuth() // Allows users to input their JWT token directly in the UI
    .build();

  // 3. Create the document object
  const document = SwaggerModule.createDocument(app, config);

  // 4. Setup the documentation endpoint route (e.g., /api)
  SwaggerModule.setup('api', app, document);
  await app.listen(process.env.PORT ?? 3000);
}
bootstrap();

import { DocumentBuilder, SwaggerCustomOptions } from '@nestjs/swagger';

export const swaggerCustomOptions: SwaggerCustomOptions = {
  swaggerOptions: {
    persistAuthorization: true,
  },
};

export const swaggerConfig = new DocumentBuilder()
  .setTitle('Shorts Maker')
  .setDescription('This document is for Shorts Maker API Swagger Document.')
  .setVersion('0.1')
  .addTag('Shorts Maker')
  .addBearerAuth(
    { type: 'http', scheme: 'bearer', bearerFormat: 'Token' },
    'Bearer',
  )
  .build();

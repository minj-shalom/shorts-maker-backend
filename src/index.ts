import { APP_FILTER } from '@nestjs/core';
import { IllegalArgumentExceptionFilter } from './common/exceptions/handler/Illegal.argument.exception.filter';
import { CacheConfigurationModule } from './infrastructure/configuration/cache.configuration.module';
import { ConfigurationModule } from './infrastructure/configuration/configuration.module';
import { AuthModule } from './domain/auth/auth.module';
import { LogModule } from './domain/log/log.module';
import { TokenModule } from './domain/token/token.module';

export const DomainModules = [
  AuthModule,
  CacheConfigurationModule,
  ConfigurationModule,
  LogModule,
  TokenModule,
];

export const GlobalExceptionFilter = [
  { provide: APP_FILTER, useClass: IllegalArgumentExceptionFilter },
];

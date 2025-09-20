import { Module } from '@nestjs/common';
import { APP_INTERCEPTOR } from '@nestjs/core';
import { AppLoggerModule } from './logger/logger.module';
import { LoggingInterceptor } from './interceptors/logging.interceptor';
import { CacheModule } from 'src/infrastructure/configuration/redis/cache.module';
import { RateLimitMiddleware } from './middlewares/rate-limit.middleware';

@Module({
  imports: [AppLoggerModule, CacheModule],
  providers: [
    { provide: APP_INTERCEPTOR, useClass: LoggingInterceptor },
    RateLimitMiddleware,
  ],
  exports: [AppLoggerModule, RateLimitMiddleware],
})
export class CommonModule {}

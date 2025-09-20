import {
  Injectable,
  NestMiddleware,
  HttpException,
  HttpStatus,
} from '@nestjs/common';
import { Response, NextFunction } from 'express';
import { CacheService } from '../../infrastructure/configuration/redis/cache.service';

@Injectable()
export class RateLimitMiddleware implements NestMiddleware {
  constructor(private readonly cacheService: CacheService) {}

  async use(req: Request, res: Response, next: NextFunction) {
    const key = `api_rate_limit:${1}`;
    const rateLimit = 5000;

    const lastRequestTime = await this.cacheService.get(key);

    if (lastRequestTime && Date.now() - Number(lastRequestTime) < rateLimit) {
      throw new HttpException(
        'Too many requests',
        HttpStatus.TOO_MANY_REQUESTS,
      );
    }
    await this.cacheService.set(key, Date.now(), rateLimit);
    next();
  }
}

import { Module } from '@nestjs/common';
import { config } from 'dotenv';
import { CacheModule } from 'src/infrastructure/configuration/redis/cache.module';
import { JwtModule } from '@nestjs/jwt';
import { TokenService } from './application/token.service';

config({ path: `.env.${process.env.NODE_ENV}` });

@Module({
  imports: [CacheModule, JwtModule.register({})],
  providers: [TokenService],
  exports: [TokenService],
})
export class TokenModule {}

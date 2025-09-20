import { Module } from '@nestjs/common';
import { config } from 'dotenv';
import { CommonModule } from 'src/common/common.module';
import { JwtModule } from '@nestjs/jwt';
import { PassportModule } from '@nestjs/passport';
import { UserModule } from '../user/user.module';
import { AuthController } from './presentation/auth.controller';
import { AuthService } from './application/auth.service';
import { JwtAccessTokenStrategy } from './common/strategy/jwt.access.token.strategy';
import { LogModule } from '../log/log.module';
import { TokenModule } from '../token/token.module';
import { EmailModule } from '../email/email.module';

config({ path: `.env.${process.env.NODE_ENV}` });

@Module({
  imports: [
    CommonModule,
    EmailModule,
    JwtModule.register({
      secret: process.env.JWT_SECRET,
    }),
    LogModule,
    PassportModule,
    TokenModule,
    UserModule,
  ],
  controllers: [AuthController],
  providers: [AuthService, JwtAccessTokenStrategy],
  exports: [AuthService, JwtAccessTokenStrategy],
})
export class AuthModule {}

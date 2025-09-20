import { Injectable } from '@nestjs/common';
import { Strategy, ExtractJwt } from 'passport-jwt';
import { PassportStrategy } from '@nestjs/passport';
import { config } from 'dotenv';
import { EntityManager } from '@mikro-orm/postgresql';
import { User } from 'src/domain/user/domain/user.entity';
import { BusinessException } from 'src/common/exceptions/exception/buisness.exception';
import { UserExceptionCode } from 'src/common/exceptions/error-codes/user.exception.codes';
import { UserAccountStatusEnum } from 'src/domain/user/domain/status/UserAccountStatusEnum';
import * as jwt from 'jsonwebtoken';

config({ path: `.env.${process.env.NODE_ENV}` });

@Injectable()
export class JwtAccessTokenStrategy extends PassportStrategy(Strategy) {
  constructor(private readonly em: EntityManager) {
    super({
      jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
      ignoreExpiration: false,
      secretOrKey: process.env.JWT_SECRET_ACCESS,
    });
  }

  async validate(payload) {
    try {
      // 사용자 인증 토큰이 아닐 경우 예외 처리
      if (payload?.scope !== 'auth') {
        throw new BusinessException(UserExceptionCode.INVALID_ACCESS);
      }

      // 사용자 조회
      const user = await this.em.findOne(User, {
        id: payload?.id,
        status: { $ne: UserAccountStatusEnum.INACTIVE },
        deleted_at: null,
      });

      // 사용자가 존재하지 않을 경우 예외 처리
      if (!user) {
        throw new BusinessException(UserExceptionCode.USER_NOT_FOUND);
      }

      // 사용자 상태가 활성화가 아닐 경우 예외 처리
      if (user?.status !== UserAccountStatusEnum.ACTIVE) {
        throw new BusinessException(UserExceptionCode.INVALID_ACCESS);
      }

      return user;
    } catch (e) {
      throw e;
    }
  }

  async refreshAccessToken(refreshToken: string): Promise<string> {
    if (!process.env.JWT_SECRET_REFRESH || !process.env.JWT_SECRET_ACCESS) {
      throw new Error(
        'JWT_SECRET_REFRESH 또는 JWT_SECRET_ACCESS 환경 변수가 설정되지 않았습니다.',
      );
    }

    try {
      // 리프레시 토큰 검증
      const payload: any = jwt.verify(
        refreshToken,
        process.env.JWT_SECRET_REFRESH,
      );

      // 사용자 조회
      const user = await this.em.findOne(User, {
        id: payload?.id,
        status: { $ne: UserAccountStatusEnum.INACTIVE },
        deleted_at: null,
      });

      // 사용자가 존재하지 않을 경우 예외 처리
      if (!user) {
        throw new BusinessException(UserExceptionCode.USER_NOT_FOUND);
      }

      // 사용자 상태가 활성화가 아닐 경우 예외 처리
      if (user?.status !== UserAccountStatusEnum.ACTIVE) {
        throw new BusinessException(UserExceptionCode.INVALID_ACCESS);
      }

      // 새 액세스 토큰 발급
      const newAccessToken = jwt.sign(
        { id: payload.id, scope: 'auth' },
        process.env.JWT_SECRET_ACCESS,
        { expiresIn: '2h' },
      );

      return newAccessToken;
    } catch {
      // 인증 토큰 갱신에 실패한 경우 예외 처리
      throw new BusinessException(UserExceptionCode.TOKEN_EXPIRED);
    }
  }
}

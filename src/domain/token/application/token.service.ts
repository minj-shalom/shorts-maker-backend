import { Inject, Injectable } from '@nestjs/common';
import { CacheService } from '../../../infrastructure/configuration/redis/cache.service';
import { JwtService, TokenExpiredError } from '@nestjs/jwt';
import { User } from 'src/domain/user/domain/user.entity';
import { BusinessException } from 'src/common/exceptions/exception/buisness.exception';
import { UserExceptionCode } from 'src/common/exceptions/error-codes/user.exception.codes';

@Injectable()
export class TokenService {
  private readonly ttlMap: Record<'refresh-token' | 'email-token', number> = {
    'refresh-token': 60 * 60 * 72, // 72시간
    'email-token': 60 * 60, // 1시간
  };

  constructor(
    @Inject(CacheService) private cacheService: CacheService,
    @Inject(JwtService) private jwtService: JwtService,
  ) {}

  /**
   * @version v1.0
   * @date 2025-09-13
   * @author 이민재
   * @description Redis DB에 Token 설정
   * @return 성공 여부(boolean)
   */
  private async setTokens(data: {
    type: 'refresh-token' | 'email-token';
    token: string;
    userId: number;
  }): Promise<boolean> {
    try {
      const { type, token, userId } = data;

      // TTL 조회
      const ttl = this.ttlMap[type];

      // 토큰 저장
      await this.cacheService.set(`${type}-${userId}`, token, ttl);

      // 쿨다운 저장
      await this.cacheService.set(
        `${type}-${userId}-cooldown`,
        { iat: Date.now() },
        60,
      );

      return true;
    } catch (e) {
      throw e;
    }
  }

  /**
   * @version v1.0
   * @date 2025-09-13
   * @author 이민재
   * @description 사용자 인증 토큰 발급
   * @return accessToken, refreshToken
   */
  async issueAuthToken(data: {
    user: User;
  }): Promise<{ accessToken: string; refreshToken: string }> {
    try {
      const { user } = data;

      const type = 'refresh-token';

      // 액세스 토큰 발급
      const accessToken = this.jwtService.sign(
        {
          id: user?.id,
          scope: 'auth',
        },
        {
          secret: process.env.JWT_SECRET_ACCESS,
          expiresIn: '2h',
        },
      );

      // 리프레시 토큰 발급
      const refreshToken = this.jwtService.sign(
        {
          id: user?.id,
          scope: 'auth',
        },
        {
          secret: process.env.JWT_SECRET_REFRESH,
          expiresIn: '72h',
        },
      );

      // Redis DB에 Token 설정
      await this.setTokens({
        type,
        token: refreshToken,
        userId: user.id,
      });

      return { accessToken, refreshToken };
    } catch (e) {
      throw e;
    }
  }

  /**
   * @version v1.0
   * @date 2025-09-13
   * @author 이민재
   * @description 이메일 인증 토큰 발급
   * @return emailToken
   */
  async issueEmailToken(data: { user: User }): Promise<{ emailToken: string }> {
    try {
      const { user } = data;

      const type = 'email-token';

      // 쿨다운 키 존재 여부 확인
      const exists = await this.cacheService.get(
        `${type}-${user?.id}-cooldown`,
      );

      // 인증 토큰 재발송 요청이 쿨다운 시간 내에 들어왔을 경우 예외 처리
      if (exists) {
        throw new BusinessException(UserExceptionCode.TOO_MANY_REQUESTS);
      }

      // 이메일 인증 토큰 발급
      const emailToken = this.jwtService.sign(
        {
          id: user?.id,
          scope: 'email',
        },
        {
          secret: process.env.JWT_SECRET_VERIFY_EMAIL,
          expiresIn: '1h',
        },
      );

      // Redis DB에 Token 설정
      await this.setTokens({
        type,
        token: emailToken,
        userId: user.id,
      });

      return { emailToken };
    } catch (e) {
      throw e;
    }
  }

  /**
   * @version v1.0
   * @date 2025-09-16
   * @author 이민재
   * @description 이메일 인증 토큰 검증
   * @return payload
   */
  async verifyEmailToken(data: { token: string }): Promise<any> {
    try {
      const { token } = data;

      const type = 'email-token';

      // 이메일 인증 토큰 검증 및 payload 추출
      const payload = await this.jwtService.verifyAsync(token, {
        secret: process.env.JWT_SECRET_VERIFY_EMAIL,
      });

      // 인증 토큰 존재 여부 확인
      const exists = await this.cacheService.get(`${type}-${payload?.id}`);

      // 인증 토큰이 유효하지 않은 경우 예외 처리
      if (!exists || exists !== token) {
        throw new BusinessException(UserExceptionCode.INVALID_ACCESS);
      }

      return payload;
    } catch (e) {
      // BusinessException throw
      if (e instanceof BusinessException) {
        throw e;
      }

      // 인증 토큰이 만료되었을 경우 예외 처리
      if (e instanceof TokenExpiredError) {
        throw new BusinessException(UserExceptionCode.TOKEN_EXPIRED);
      }

      throw e;
    }
  }
}

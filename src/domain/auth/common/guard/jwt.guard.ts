import { AuthGuard } from '@nestjs/passport';
import { ExecutionContext, Injectable } from '@nestjs/common';
import { config } from 'dotenv';
import { BusinessException } from '../../../../common/exceptions/exception/buisness.exception';
import { UserExceptionCode } from 'src/common/exceptions/error-codes/user.exception.codes';
import { JwtAccessTokenStrategy } from '../strategy/jwt.access.token.strategy';
import * as jwt from 'jsonwebtoken';

config({ path: `.env.${process.env.NODE_ENV}` });

@Injectable()
export class JwtGuard extends AuthGuard('jwt') {
  private readonly jwtAccessTokenStrategy: JwtAccessTokenStrategy;
  private request;
  private response;

  constructor(jwtAccessTokenStrategy: JwtAccessTokenStrategy) {
    super();
    this.jwtAccessTokenStrategy = jwtAccessTokenStrategy;
  }

  handleRequest(err, user, info) {
    // 인증 토큰이 만료되었을 경우 예외 처리
    if (info && info.name === 'TokenExpiredError') {
      throw info;
    }

    // Passport 전략이나 내부 코드에서 runtime error가 발생한 경우 예외 처리
    if (err) {
      throw err;
    }

    // 토큰은 존재하지만 인증에 실패한 경우 예외 처리
    if (!user) {
      throw new BusinessException(UserExceptionCode.UNAUTHENTICATED);
    }

    return user;
  }

  async canActivate(context: ExecutionContext): Promise<any> {
    // 요청/응답 객체 저장
    this.request = context?.switchToHttp()?.getRequest();
    this.response = context?.switchToHttp()?.getResponse<Response>();

    const authHeader =
      this.request?.headers['authorization'] ||
      this.request?.cookies['authorization'];

    // 쿠키에서 토큰 가져와 Authorization 헤더로 세팅
    if (authHeader) {
      this.request.headers['authorization'] = authHeader?.startsWith('Bearer ')
        ? authHeader
        : `Bearer ${authHeader}`;
    } else {
      // 토큰이 존재하지 않을 경우 예외 처리
      throw new BusinessException(UserExceptionCode.UNAUTHENTICATED);
    }

    try {
      // JwtStrategy 실행
      await super.canActivate(context);

      return true;
    } catch (e) {
      // 인증 토큰이 만료되었을 경우
      if (e?.name === 'TokenExpiredError') {
        const refreshToken = this?.request?.cookies['refreshToken'];

        // 리프레시 토큰이 없는 경우 예외 처리
        if (!refreshToken) {
          throw new BusinessException(UserExceptionCode.TOKEN_EXPIRED);
        }

        // 리프레시 토큰으로 새 액세스 토큰 발급
        const newAccessToken =
          await this.jwtAccessTokenStrategy.refreshAccessToken(refreshToken);

        // 새 액세스 토큰을 response header에 세팅
        this.response.setHeader('Authorization', `Bearer ${newAccessToken}`);

        // 새 토큰으로 유저 정보 반환
        this.request.user = await this.jwtAccessTokenStrategy.validate(
          this.decodeJwt(newAccessToken),
        );

        return true;
      }
      throw e;
    }
  }

  private decodeJwt(token: string) {
    if (!process.env.JWT_SECRET_ACCESS) {
      throw new Error('JWT_SECRET_ACCESS 환경 변수가 설정되지 않았습니다.');
    }

    // JWT payload를 디코딩
    return jwt.verify(token, process.env.JWT_SECRET_ACCESS);
  }
}

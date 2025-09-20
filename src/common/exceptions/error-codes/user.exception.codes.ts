import { HttpStatus } from '@nestjs/common';
import { Enum, EnumType } from 'ts-jenum';

@Enum('code')
export class UserExceptionCode extends EnumType<UserExceptionCode>() {
  static readonly INVALID_PASSWORD = new UserExceptionCode(
    HttpStatus.BAD_REQUEST,
    'UEC001',
    'INVALID_PASSWORD',
    '비밀번호가 유효하지 않습니다.',
  );

  static readonly UNAUTHENTICATED = new UserExceptionCode(
    HttpStatus.UNAUTHORIZED,
    'UEC002',
    'UNAUTHENTICATED',
    '인증이 필요한 요청입니다.',
  );

  static readonly INVALID_CREDENTIALS = new UserExceptionCode(
    HttpStatus.UNAUTHORIZED,
    'UEC003',
    'INVALID_CREDENTIALS',
    '아이디 또는 비밀번호가 올바르지 않습니다.',
  );

  static readonly TOKEN_EXPIRED = new UserExceptionCode(
    HttpStatus.UNAUTHORIZED,
    'UEC004',
    'TOKEN_EXPIRED',
    '인증 토큰이 만료되었습니다.',
  );

  static readonly INVALID_ACCESS = new UserExceptionCode(
    HttpStatus.FORBIDDEN,
    'UEC005',
    'INVALID_ACCESS',
    '유효하지 않은 접근입니다.',
  );

  static readonly USER_NOT_FOUND = new UserExceptionCode(
    HttpStatus.NOT_FOUND,
    'UEC006',
    'USER_NOT_FOUND',
    '해당 사용자를 찾을 수 없습니다.',
  );

  static readonly USER_ALREADY_EXIST = new UserExceptionCode(
    HttpStatus.CONFLICT,
    'UEC007',
    'USER_ALREADY_EXIST',
    '해당 사용자가 이미 존재합니다.',
  );

  static readonly TOO_MANY_REQUESTS = new UserExceptionCode(
    HttpStatus.TOO_MANY_REQUESTS,
    'UEC008',
    'TOO_MANY_REQUESTS',
    '요청이 너무 많습니다. 잠시 후 다시 시도해주세요.',
  );

  private constructor(
    readonly httpStatus: number,
    readonly code: string,
    readonly errorString: string,
    readonly message: string,
  ) {
    super();
  }
}

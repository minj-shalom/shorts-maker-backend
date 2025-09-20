import { HttpException } from '@nestjs/common';
import { UserExceptionCode } from '../error-codes/user.exception.codes';

type ExceptionCode = UserExceptionCode;

export class BusinessException extends HttpException {
  constructor(exceptionCode: ExceptionCode, message?: string) {
    super(
      {
        statusCode: exceptionCode.httpStatus,
        errorCode: exceptionCode.code,
        errorDesc: exceptionCode.errorString,
        message: message || exceptionCode.message,
      },
      exceptionCode.httpStatus,
    );
  }
}

import { Inject, Injectable } from '@nestjs/common';
import { EntityManager } from '@mikro-orm/postgresql';
import { SignUpDto } from '../presentation/dto/request-dtos/sign-up.request.dto';
import { User } from 'src/domain/user/domain/user.entity';
import { UserAccountStatusEnum } from 'src/domain/user/domain/status/UserAccountStatusEnum';
import { BusinessException } from 'src/common/exceptions/exception/buisness.exception';
import { UserExceptionCode } from 'src/common/exceptions/error-codes/user.exception.codes';
import { UserAccountRoleEnum } from 'src/domain/user/domain/status/UserAccountRoleEnum';
import { LogService } from 'src/domain/log/application/log.service';
import { AuthLogTypeEnum } from 'src/domain/log/domain/status/AuthLogTypeEnum';
import { TokenService } from 'src/domain/token/application/token.service';
import { EmailService } from 'src/domain/email/application/email.service';
import bcrypt from 'bcrypt';
import { VerifyEmailDto } from '../presentation/dto/request-dtos/verify-email.request.dto';
import { ResendVerifyEmailTokenDto } from '../presentation/dto/request-dtos/resend-verify-email-token.request.dto';
import { SignInDto } from '../presentation/dto/request-dtos/sign-in.request.dto';
import { SendTemporaryPasswordDto } from '../presentation/dto/request-dtos/send-temporary-password.request.dto';
import { UpdatePasswordDto } from '../presentation/dto/request-dtos/update-password.request.dto';
import { EmailLog } from 'src/domain/log/domain/email-log.entity';
import { EmailLogTypeEnum } from 'src/domain/log/domain/status/EmailLogTypeEnum';
import { EmailTemplateTypeEnum } from 'src/domain/email/domain/status/EmailTemplateTypeEnum';

@Injectable()
export class AuthService {
  constructor(
    private readonly em: EntityManager,
    @Inject(EmailService) private emailService: EmailService,
    @Inject(LogService) private logService: LogService,
    @Inject(TokenService) private tokenService: TokenService,
  ) {}

  /**
   * @version v1.0
   * @date 2025-09-13
   * @author 이민재
   * @description 비밀번호 유효성 검사
   * @return 유효성(boolean)
   */
  private async validatePassword(password: string): Promise<boolean> {
    try {
      const upper = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
      const lower = 'abcdefghijklmnopqrstuvwxyz';
      const number = '0123456789';
      const special = '!@#$%^&*()-_=+[]{}|;:,.<>?';

      // 비밀번호 길이 검사
      if (password.length < 8) return false;

      let hasUpper = false;
      let hasLower = false;
      let hasNumber = false;
      let hasSpecial = false;

      // 비밀번호 유효성 검사
      for (const char of password) {
        if (upper.includes(char)) hasUpper = true;
        else if (lower.includes(char)) hasLower = true;
        else if (number.includes(char)) hasNumber = true;
        else if (special.includes(char)) hasSpecial = true;
      }

      return hasUpper && hasLower && hasNumber && hasSpecial;
    } catch (e) {
      throw e;
    }
  }

  /**
   * @version v1.0
   * @date 2025-09-13
   * @author 이민재
   * @description 비밀번호 해시
   * @return hashedPassword
   */
  private async hashPassword(plainPassword: string): Promise<string> {
    try {
      const saltRounds = 10; // 일반적으로 10~12 사용

      return await bcrypt.hash(plainPassword, saltRounds);
    } catch (e) {
      throw e;
    }
  }

  /**
   * @version v1.0
   * @date 2025-09-17
   * @author 이민재
   * @description 비밀번호 검증
   * @return 일치 여부(boolean)
   */
  private async verifyPassword(
    plainPassword: string,
    hashedPassword: string,
  ): Promise<boolean> {
    try {
      return await bcrypt.compare(plainPassword, hashedPassword);
    } catch (e) {
      throw e;
    }
  }

  /**
   * @version v1.0
   * @date 2025-09-20
   * @author 이민재
   * @description 임시 비밀번호 생성
   * @return temporaryPassword
   */
  private async createTemporaryPassword(length: number = 12): Promise<string> {
    try {
      const upper = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
      const lower = 'abcdefghijklmnopqrstuvwxyz';
      const number = '0123456789';
      const special = '!@#$%^&*()-_=+[]{}|;:,.<>?';

      // 각각에서 반드시 하나씩 고름
      const getRandomChar = (chars: string) =>
        chars[Math.floor(Math.random() * chars.length)];

      const requiredChars = [
        getRandomChar(upper),
        getRandomChar(lower),
        getRandomChar(number),
        getRandomChar(special),
      ];

      const allChars = upper + lower + number + special;

      // 남은 자리수만큼 랜덤하게 추가
      const remainingLength = length - requiredChars?.length;
      for (let i = 0; i < remainingLength; i++) {
        requiredChars?.push(getRandomChar(allChars));
      }

      // 랜덤하게 섞기 (Fisher-Yates shuffle)
      for (let i = requiredChars?.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [requiredChars[i], requiredChars[j]] = [
          requiredChars[j],
          requiredChars[i],
        ];
      }

      return requiredChars.join('');
    } catch (e) {
      throw e;
    }
  }

  /**
   * @version v1.0
   * @date 2025-09-11
   * @author 이민재
   * @description 회원가입
   * @return 성공 여부(boolean)
   */
  async signUp(data: {
    signUpDto: SignUpDto;
    ipAddress: string;
  }): Promise<boolean> {
    return await this.em.transactional(async (em): Promise<boolean> => {
      try {
        const { signUpDto, ipAddress } = data;
        const { name, email, password, fingerprint } = signUpDto;

        // 사용자 조회
        const user = await em.findOne(User, {
          email,
          status: { $ne: UserAccountStatusEnum.INACTIVE },
          deleted_at: null,
        });

        // 사용자가 존재할 경우 예외 처리
        if (user) {
          throw new BusinessException(UserExceptionCode.USER_ALREADY_EXIST);
        }

        // 비밀번호 유효성 검사
        const isPasswordValid = await this.validatePassword(password);

        // 비밀번호가 유효하지 않을 경우 예외 처리
        if (!isPasswordValid) {
          throw new BusinessException(UserExceptionCode.INVALID_PASSWORD);
        }

        // 비밀번호 해시
        const hashedPassword = await this.hashPassword(password);

        // 사용자 생성
        const newUser = new User({
          email,
          name,
          password: hashedPassword,
          role: UserAccountRoleEnum.USER,
          status: UserAccountStatusEnum.EMAIL_VERIFICATION_REQUIRED,
        });

        // 생성 일시 설정
        newUser.created_at = new Date();

        // DB에 저장
        await em.persistAndFlush(newUser);

        // AuthLog 생성
        await this.logService.createAuthLog({
          user: newUser,
          type: AuthLogTypeEnum.SIGN_UP,
          ipAddress,
          fingerprint,
        });

        // 이메일 인증 토큰 발급
        const { emailToken } = await this.tokenService.issueEmailToken({
          user: newUser,
        });

        // 이메일 인증 토큰 발송
        await this.emailService.sendEmailVerificationToken({
          user: newUser,
          emailToken,
          ipAddress,
          fingerprint,
        });

        return true;
      } catch (e) {
        throw e;
      }
    });
  }

  /**
   * @version v1.0
   * @date 2025-09-16
   * @author 이민재
   * @description 이메일 인증
   * @return 성공 여부(boolean)
   */
  async verifyEmail(data: {
    verifyEmailDto: VerifyEmailDto;
    ipAddress: string;
  }): Promise<boolean> {
    return await this.em.transactional(async (em): Promise<boolean> => {
      try {
        const { verifyEmailDto, ipAddress } = data;
        const { token } = verifyEmailDto;

        // 이메일 인증 토큰 검증
        const payload = await this.tokenService.verifyEmailToken({
          token,
        });

        // 이메일 인증 토큰이 아닐 경우 예외 처리
        if (payload?.scope !== 'email') {
          throw new BusinessException(UserExceptionCode.INVALID_ACCESS);
        }

        // 사용자 조회
        const user = await em.findOne(User, {
          id: payload?.id,
          status: { $ne: UserAccountStatusEnum.INACTIVE },
          deleted_at: null,
        });

        // 사용자가 존재하지 않을 경우 예외 처리
        if (!user) {
          throw new BusinessException(UserExceptionCode.USER_NOT_FOUND);
        }

        // 사용자 상태가 이메일 인증 필요가 아닐 경우 예외 처리
        if (
          user?.status !== UserAccountStatusEnum.EMAIL_VERIFICATION_REQUIRED
        ) {
          throw new BusinessException(UserExceptionCode.INVALID_ACCESS);
        }

        // 상태 설정
        user.status = UserAccountStatusEnum.ACTIVE;

        // 수정 일시 설정
        user.updated_at = new Date();

        // DB에 저장
        await em.persistAndFlush(user);

        // AuthLog 생성
        await this.logService.createAuthLog({
          user: user,
          type: AuthLogTypeEnum.VERIFY_EMAIL,
          ipAddress: ipAddress,
        });

        return true;
      } catch (e) {
        throw e;
      }
    });
  }

  /**
   * @version v1.0
   * @date 2025-09-16
   * @author 이민재
   * @description 이메일 인증 토큰 재발송
   * @return 성공 여부(boolean)
   */
  async resendVerifyEmailToken(data: {
    resendVerifyEmailTokenDto: ResendVerifyEmailTokenDto;
    ipAddress: string;
  }): Promise<boolean> {
    return await this.em.transactional(async (em): Promise<boolean> => {
      try {
        const { resendVerifyEmailTokenDto, ipAddress } = data;
        const { email, fingerprint } = resendVerifyEmailTokenDto;

        // 사용자 조회
        const user = await em.findOne(User, {
          email,
          status: { $ne: UserAccountStatusEnum.INACTIVE },
          deleted_at: null,
        });

        // 사용자가 존재하지 않을 경우 예외 처리
        if (!user) {
          throw new BusinessException(UserExceptionCode.USER_NOT_FOUND);
        }

        // 사용자 상태가 이메일 인증 필요가 아닐 경우 예외 처리
        if (
          user?.status !== UserAccountStatusEnum.EMAIL_VERIFICATION_REQUIRED
        ) {
          throw new BusinessException(UserExceptionCode.INVALID_ACCESS);
        }

        // 이메일 인증 토큰 발급
        const { emailToken } = await this.tokenService.issueEmailToken({
          user,
        });

        // 이메일 인증 토큰 발송
        await this.emailService.sendEmailVerificationToken({
          user,
          emailToken,
          ipAddress,
          fingerprint,
        });

        return true;
      } catch (e) {
        throw e;
      }
    });
  }

  /**
   * @version v1.0
   * @date 2025-09-20
   * @author 이민재
   * @description 임시 비밀번호 발송
   * @return 성공 여부(boolean)
   */
  async sendTemporaryPassword(data: {
    sendTemporaryPasswordDto: SendTemporaryPasswordDto;
    ipAddress: string;
  }): Promise<boolean> {
    return await this.em.transactional(async (em): Promise<boolean> => {
      try {
        const { sendTemporaryPasswordDto, ipAddress } = data;
        const { email, fingerprint } = sendTemporaryPasswordDto;

        // 사용자 조회
        const user = await em.findOne(User, {
          email,
          status: { $ne: UserAccountStatusEnum.INACTIVE },
          deleted_at: null,
        });

        // 사용자가 존재하지 않을 경우 예외 처리
        if (!user) {
          throw new BusinessException(UserExceptionCode.USER_NOT_FOUND);
        }

        // 이메일 로그 조회
        const emailLog = await em.findOne(
          EmailLog,
          {
            user,
            type: EmailLogTypeEnum.EMAIL_SEND_SUCCESS,
            template: EmailTemplateTypeEnum.TEMP_PASSWORD,
          },
          {
            orderBy: { created_at: 'DESC' },
          },
        );

        if (emailLog) {
          const now = new Date();
          const createdAt = new Date(emailLog.created_at);
          const diffMs = now.getTime() - createdAt.getTime();
          const diffMinutes = diffMs / 1000 / 60;

          // 임시 비밀번호 발송 요청이 쿨다운 시간 내에 들어왔을 경우 예외 처리
          if (diffMinutes < 1) {
            throw new BusinessException(UserExceptionCode.TOO_MANY_REQUESTS);
          }
        }

        // 임시 비밀번호 생성
        const temporaryPassword = await this.createTemporaryPassword();

        // 비밀번호 변경
        await this.updatePassword({
          user,
          updatePasswordDto: {
            password: temporaryPassword,
            fingerprint,
          },
          ipAddress,
        });

        // 임시 비밀번호 발송
        await this.emailService.sendTemporaryPassword({
          user,
          temporaryPassword,
          ipAddress,
          fingerprint,
        });

        return true;
      } catch (e) {
        throw e;
      }
    });
  }

  /**
   * @version v1.0
   * @date 2025-09-17
   * @author 이민재
   * @description 로그인
   * @return Token
   */
  async signIn(data: { signInDto: SignInDto; ipAddress: string }): Promise<{
    accessToken: string;
    refreshToken: string;
  }> {
    return await this.em.transactional(
      async (em): Promise<{ accessToken: string; refreshToken: string }> => {
        try {
          const { signInDto, ipAddress } = data;
          const { email, password } = signInDto;

          // 사용자 조회
          const user = await em.findOne(User, {
            email,
            status: { $ne: UserAccountStatusEnum.INACTIVE },
            deleted_at: null,
          });

          // 사용자가 존재하지 않을 경우 예외 처리
          if (!user) {
            throw new BusinessException(UserExceptionCode.INVALID_CREDENTIALS);
          }

          // 사용자 상태가 활성화가 아닐 경우 예외 처리
          if (user?.status !== UserAccountStatusEnum.ACTIVE) {
            throw new BusinessException(UserExceptionCode.INVALID_ACCESS);
          }

          // 비밀번호 검증
          const isMatch = await this.verifyPassword(password, user?.password);

          // 비밀번호가 일치하지 않을 경우 예외 처리
          if (!isMatch) {
            throw new BusinessException(UserExceptionCode.INVALID_CREDENTIALS);
          }

          // 사용자 인증 토큰 발급
          const token = await this.tokenService.issueAuthToken({
            user,
          });

          // AuthLog 생성
          await this.logService.createAuthLog({
            user: user,
            type: AuthLogTypeEnum.SIGN_IN,
            ipAddress: ipAddress,
          });

          // Token 반환
          return token;
        } catch (e) {
          throw e;
        }
      },
    );
  }

  /**
   * @version v1.0
   * @date 2025-09-20
   * @author 이민재
   * @description 비밀번호 변경
   * @return 성공 여부(boolean)
   */
  async updatePassword(data: {
    user: User;
    updatePasswordDto: UpdatePasswordDto;
    ipAddress: string;
  }): Promise<boolean> {
    return await this.em.transactional(async (em): Promise<boolean> => {
      try {
        const { user, updatePasswordDto, ipAddress } = data;
        const { password, fingerprint } = updatePasswordDto;

        // 비밀번호 해시
        const hashedPassword = await this.hashPassword(password);

        // 비밀번호 설정
        user.password = hashedPassword;

        // 수정 일시 설정
        user.updated_at = new Date();

        // DB에 저장
        await em.persistAndFlush(user);

        // AuthLog 생성
        await this.logService.createAuthLog({
          user,
          type: AuthLogTypeEnum.UPDATE,
          ipAddress,
          fingerprint,
        });

        return true;
      } catch (e) {
        throw e;
      }
    });
  }
}

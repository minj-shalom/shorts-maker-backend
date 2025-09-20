import {
  Body,
  Controller,
  HttpCode,
  HttpStatus,
  Patch,
  Post,
  Req,
  Res,
  UseGuards,
} from '@nestjs/common';
import {
  ApiBearerAuth,
  ApiCreatedResponse,
  ApiOkResponse,
  ApiOperation,
  ApiTags,
} from '@nestjs/swagger';
import { AppLogger } from 'src/common/logger/logger.service';
import { AuthService } from '../application/auth.service';
import type { Response } from 'express';
import { SignUpDto } from './dto/request-dtos/sign-up.request.dto';
import { FORWARDED_FOR_TOKEN_HEADER } from 'src/common/constants/common';
import { VerifyEmailDto } from './dto/request-dtos/verify-email.request.dto';
import { ResendVerifyEmailTokenDto } from './dto/request-dtos/resend-verify-email-token.request.dto';
import { SignInDto } from './dto/request-dtos/sign-in.request.dto';
import { SendTemporaryPasswordDto } from './dto/request-dtos/send-temporary-password.request.dto';
import { UpdatePasswordDto } from './dto/request-dtos/update-password.request.dto';
import { JwtGuard } from '../common/guard/jwt.guard';
import { User } from 'src/domain/user/domain/user.entity';

@ApiTags('Auth')
@Controller('auth')
export class AuthController {
  constructor(
    private readonly logger: AppLogger,
    private readonly authService: AuthService,
  ) {
    this.logger.setContext(AuthController.name);
  }

  /**
   * @version v1.0
   * @date 2025-09-11
   * @author 이민재
   * @description 회원가입
   */
  @Post('/sign-up')
  @HttpCode(HttpStatus.CREATED)
  @ApiOperation({
    summary: '회원가입',
    description: '회원가입 합니다.',
  })
  @ApiCreatedResponse({
    description: '회원가입 했습니다.',
    type: '',
  })
  async signUp(@Req() req, @Body() signUpDto: SignUpDto, @Res() res: Response) {
    try {
      await this.authService.signUp({
        signUpDto,
        ipAddress: req.header(FORWARDED_FOR_TOKEN_HEADER) || req.ip,
      });

      res.status(HttpStatus.CREATED).json({
        status: HttpStatus.CREATED,
        message: '회원가입 했습니다.',
      });
    } catch (e) {
      throw e;
    }
  }

  /**
   * @version v1.0
   * @date 2025-09-16
   * @author 이민재
   * @description 이메일 인증
   */
  @Post('/verify-email')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({
    summary: '이메일 인증',
    description: '이메일 인증 합니다.',
  })
  @ApiOkResponse({
    description: '이메일 인증 했습니다.',
    type: '',
  })
  async verifyEmail(
    @Req() req,
    @Body() verifyEmailDto: VerifyEmailDto,
    @Res() res: Response,
  ) {
    try {
      await this.authService.verifyEmail({
        verifyEmailDto,
        ipAddress: req.header(FORWARDED_FOR_TOKEN_HEADER) || req.ip,
      });

      res.status(HttpStatus.OK).json({
        status: HttpStatus.OK,
        message: '이메일 인증 했습니다.',
      });
    } catch (e) {
      throw e;
    }
  }

  /**
   * @version v1.0
   * @date 2025-09-16
   * @author 이민재
   * @description 이메일 인증 토큰 재발송
   */
  @Post('/verify-email/token')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({
    summary: '이메일 인증 토큰 재발송',
    description: '이메일 인증 토큰을 재발송 합니다.',
  })
  @ApiOkResponse({
    description: '이메일 인증 토큰을 재발송 했습니다.',
    type: '',
  })
  async resendVerifyEmailToken(
    @Req() req,
    @Body() resendVerifyEmailTokenDto: ResendVerifyEmailTokenDto,
    @Res() res: Response,
  ) {
    try {
      await this.authService.resendVerifyEmailToken({
        resendVerifyEmailTokenDto,
        ipAddress: req.header(FORWARDED_FOR_TOKEN_HEADER) || req.ip,
      });

      res.status(HttpStatus.OK).json({
        status: HttpStatus.OK,
        message: '이메일 인증 토큰을 재발송 했습니다.',
      });
    } catch (e) {
      throw e;
    }
  }

  /**
   * @version v1.0
   * @date 2025-09-20
   * @author 이민재
   * @description 임시 비밀번호 발송
   */
  @Post('/temp-password')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({
    summary: '임시 비밀번호 발송',
    description: '임시 비밀번호를 발송합니다.',
  })
  @ApiOkResponse({
    description: '임시 비밀번호를 발송했습니다.',
    type: '',
  })
  async sendTemporaryPassword(
    @Req() req,
    @Body() sendTemporaryPasswordDto: SendTemporaryPasswordDto,
    @Res() res: Response,
  ) {
    try {
      await this.authService.sendTemporaryPassword({
        sendTemporaryPasswordDto,
        ipAddress: req.header(FORWARDED_FOR_TOKEN_HEADER) || req.ip,
      });

      res.status(HttpStatus.OK).json({
        status: HttpStatus.OK,
        message: '임시 비밀번호를 발송했습니다.',
      });
    } catch (e) {
      throw e;
    }
  }

  /**
   * @version v1.0
   * @date 2025-09-17
   * @author 이민재
   * @description 로그인
   * @return Token
   */
  @Post('/sign-in')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({
    summary: '로그인',
    description: '로그인 합니다.',
  })
  @ApiOkResponse({
    description: '로그인 했습니다.',
    type: '',
  })
  async signIn(@Req() req, @Body() signInDto: SignInDto, @Res() res: Response) {
    try {
      const result = await this.authService.signIn({
        signInDto,
        ipAddress: req.header(FORWARDED_FOR_TOKEN_HEADER) || req.ip,
      });

      const secureOption =
        process.env.NODE_ENV === 'development' ||
        process.env.NODE_ENV === 'production';

      res
        .cookie('Authorization', result.accessToken, {
          secure: secureOption,
          httpOnly: false,
          path: '/',
          sameSite: 'none',
        })
        .cookie('refreshToken', result.refreshToken, {
          secure: secureOption,
          httpOnly: true,
          path: '/',
          sameSite: 'none',
        });

      res.status(HttpStatus.OK).json({
        status: HttpStatus.OK,
        message: '로그인 했습니다.',
      });
    } catch (e) {
      throw e;
    }
  }

  /**
   * @version v1.0
   * @date 2025-09-20
   * @author 이민재
   * @description 비밀번호 변경
   */
  @Patch('/password')
  @HttpCode(HttpStatus.OK)
  @UseGuards(JwtGuard)
  @ApiBearerAuth('Bearer')
  @ApiOperation({
    summary: '비밀번호 변경',
    description: '비밀번호를 변경합니다.',
  })
  @ApiOkResponse({
    description: '비밀번호를 변경했습니다.',
    type: '',
  })
  async updatePassword(
    @Req() req,
    @Body() updatePasswordDto: UpdatePasswordDto,
    @Res() res: Response,
  ) {
    try {
      const user: User = req.user;

      await this.authService.updatePassword({
        user,
        updatePasswordDto,
        ipAddress: req.header(FORWARDED_FOR_TOKEN_HEADER) || req.ip,
      });

      res.status(HttpStatus.OK).json({
        status: HttpStatus.OK,
        message: '비밀번호를 변경했습니다.',
      });
    } catch (e) {
      throw e;
    }
  }
}

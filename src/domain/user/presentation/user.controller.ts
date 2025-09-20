import {
  Controller,
  Get,
  HttpCode,
  HttpStatus,
  Req,
  Res,
  UseGuards,
} from '@nestjs/common';
import {
  ApiBearerAuth,
  ApiOkResponse,
  ApiOperation,
  ApiTags,
} from '@nestjs/swagger';
import { AppLogger } from 'src/common/logger/logger.service';
import { UserService } from '../application/user.service';
import { JwtGuard } from 'src/domain/auth/common/guard/jwt.guard';
import type { Response } from 'express';
import { User } from '../domain/user.entity';

@ApiTags('User')
@Controller('user')
export class UserController {
  constructor(
    private readonly logger: AppLogger,
    private readonly userService: UserService,
  ) {
    this.logger.setContext(UserController.name);
  }

  /**
   * @version v1.0
   * @date 2025-09-17
   * @author 이민재
   * @description 계정 정보 조회
   * @return GetUserAccountInfoDto
   */
  @Get('/account')
  @HttpCode(HttpStatus.OK)
  @UseGuards(JwtGuard)
  @ApiBearerAuth('Bearer')
  @ApiOperation({
    summary: '계정 정보 조회',
    description: '계정 정보를 조회합니다.',
  })
  @ApiOkResponse({
    description: '계정 정보를 조회했습니다.',
    type: '',
  })
  async getUserAccountInfo(@Req() req, @Res() res: Response) {
    try {
      const user: User = req.user;

      const result = await this.userService.getUserAccountInfo({
        user,
      });

      res.status(HttpStatus.OK).json({
        data: result,
        status: HttpStatus.OK,
        message: '계정 정보를 조회했습니다.',
      });
    } catch (e) {
      throw e;
    }
  }
}

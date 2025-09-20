import { ConflictException, Inject, Injectable } from '@nestjs/common';
import { EntityManager } from '@mikro-orm/postgresql';
import { MailerService } from '@nestjs-modules/mailer';
import { join } from 'path';
import { LogService } from 'src/domain/log/application/log.service';
import { User } from 'src/domain/user/domain/user.entity';
import { EmailTemplateTypeEnum } from '../domain/status/EmailTemplateTypeEnum';
import { EmailLogTypeEnum } from 'src/domain/log/domain/status/EmailLogTypeEnum';
import { readFileSync } from 'fs';
import Handlebars from 'handlebars';

@Injectable()
export class EmailService {
  constructor(
    private readonly em: EntityManager,
    @Inject(LogService) private logService: LogService,
    @Inject(MailerService) private mailerService: MailerService,
  ) {}

  /**
   * @version v1.0
   * @date 2025-09-13
   * @author 이민재
   * @description 이메일 템플릿 렌더링
   * @return body
   */
  private async renderTemplate(data: {
    templateName: string;
    context: object;
  }): Promise<string> {
    try {
      const { templateName, context } = data;

      const templateStr = readFileSync(
        join(
          process.cwd(),
          'src/domain/email/templates',
          `${templateName}.hbs`,
        ),
        'utf-8',
      );

      const template = Handlebars.compile(templateStr);

      const body = template(context);

      // body 반환
      return body;
    } catch (e) {
      throw e;
    }
  }

  /**
   * @version v1.0
   * @date 2025-09-13
   * @author 이민재
   * @description 이메일 인증 토큰 발송
   * @return 성공 여부(boolean)
   */
  async sendEmailVerificationToken(data: {
    user: User;
    emailToken: string;
    ipAddress: string;
    fingerprint?: object;
  }): Promise<boolean> {
    const { user, emailToken, ipAddress, fingerprint } = data;

    const mailOptions = {
      to: user?.email,
      subject: '[Shorts Maker] 이메일을 인증해주세요.',
      template: 'email-verification',
      context: {
        subject: '이메일을 인증해주세요.',
        userName: user?.name,
        ctaLink: `${process.env.ACCESS_ORIGIN_DOMAIN}/auth/verify-email?token=${emailToken}`,
      },
      attachments: [
        {
          filename: 'shorts-maker-white-logo.png',
          path: join(
            process.cwd(),
            'src/domain/email/assets/shorts-maker-white-logo.png',
          ),
          cid: 'logo',
        },
      ],
      headers: {
        'X-Priority': '1',
        'X-Mailer': 'Shorts Maker',
      },
      messageId: `<email-verification-${user?.id}.${Date.now()}@minj-shalom.dev>`,
    };

    const body = await this.renderTemplate({
      templateName: mailOptions?.template,
      context: mailOptions?.context,
    });

    try {
      // 이메일 발송
      await this.mailerService.sendMail(mailOptions);

      await this.em.transactional(async () => {
        // 이메일 발송 로그 생성
        await this.logService.createEmailLog({
          user,
          type: EmailLogTypeEnum.EMAIL_SEND_SUCCESS,
          template: EmailTemplateTypeEnum.EMAIL_VERIFICATION,
          subject: mailOptions?.subject,
          body,
          ipAddress,
          fingerprint,
        });
      });
    } catch {
      await this.em.transactional(async () => {
        // 이메일 발송 로그 생성
        await this.logService.createEmailLog({
          user,
          type: EmailLogTypeEnum.EMAIL_SEND_FAIL,
          template: EmailTemplateTypeEnum.EMAIL_VERIFICATION,
          subject: mailOptions?.subject,
          body,
          ipAddress,
          fingerprint,
        });
      });

      throw new ConflictException('이메일 발송에 실패했습니다.');
    }

    return true;
  }

  /**
   * @version v1.0
   * @date 2025-09-20
   * @author 이민재
   * @description 임시 비밀번호 발송
   * @return 성공 여부(boolean)
   */
  async sendTemporaryPassword(data: {
    user: User;
    temporaryPassword: string;
    ipAddress: string;
    fingerprint?: object;
  }): Promise<boolean> {
    const { user, temporaryPassword, ipAddress, fingerprint } = data;

    const mailOptions = {
      to: user?.email,
      subject: '[Shorts Maker] 임시 비밀번호가 발급되었습니다.',
      template: 'temporary-password',
      context: {
        subject: '임시 비밀번호가 발급되었습니다.',
        userName: user?.name,
        temporaryPassword,
      },
      attachments: [
        {
          filename: 'shorts-maker-white-logo.png',
          path: join(
            process.cwd(),
            'src/domain/email/assets/shorts-maker-white-logo.png',
          ),
          cid: 'logo',
        },
      ],
      headers: {
        'X-Priority': '1',
        'X-Mailer': 'Shorts Maker',
      },
      messageId: `<temporary-password-${user?.id}.${Date.now()}@minj-shalom.dev>`,
    };

    const body = await this.renderTemplate({
      templateName: mailOptions?.template,
      context: mailOptions?.context,
    });

    try {
      // 이메일 발송
      await this.mailerService.sendMail(mailOptions);

      await this.em.transactional(async () => {
        // 이메일 발송 로그 생성
        await this.logService.createEmailLog({
          user,
          type: EmailLogTypeEnum.EMAIL_SEND_SUCCESS,
          template: EmailTemplateTypeEnum.TEMP_PASSWORD,
          subject: mailOptions?.subject,
          body,
          ipAddress,
          fingerprint,
        });
      });
    } catch {
      await this.em.transactional(async () => {
        // 이메일 발송 로그 생성
        await this.logService.createEmailLog({
          user,
          type: EmailLogTypeEnum.EMAIL_SEND_FAIL,
          template: EmailTemplateTypeEnum.TEMP_PASSWORD,
          subject: mailOptions?.subject,
          body,
          ipAddress,
          fingerprint,
        });
      });

      throw new ConflictException('이메일 발송에 실패했습니다.');
    }

    return true;
  }
}

import { Injectable } from '@nestjs/common';
import { EntityManager } from '@mikro-orm/postgresql';
import { User } from 'src/domain/user/domain/user.entity';
import { AuthLogTypeEnum } from '../domain/status/AuthLogTypeEnum';
import { AuthLog } from '../domain/auth-log.entity';
import { EmailLogTypeEnum } from '../domain/status/EmailLogTypeEnum';
import { EmailTemplateTypeEnum } from 'src/domain/email/domain/status/EmailTemplateTypeEnum';
import { EmailLog } from '../domain/email-log.entity';

@Injectable()
export class LogService {
  constructor(private readonly em: EntityManager) {}

  /**
   * @version v1.0
   * @date 2025-09-13
   * @author 이민재
   * @description AuthLog 생성
   * @return 성공 여부(boolean)
   */
  async createAuthLog(data: {
    user: User;
    type: AuthLogTypeEnum;
    ipAddress: string;
    fingerprint?: object;
  }): Promise<boolean> {
    return await this.em.transactional(async (em): Promise<boolean> => {
      try {
        const { user, type, ipAddress, fingerprint } = data;

        // AuthLog 생성
        const authLog = new AuthLog({
          user,
          type,
          ip_address: ipAddress,
          fingerprint,
        });

        // 생성 일시 설정
        authLog.created_at = new Date();

        // DB에 저장
        await em.persistAndFlush(authLog);

        return true;
      } catch (e) {
        throw e;
      }
    });
  }

  /**
   * @version v1.0
   * @date 2025-09-13
   * @author 이민재
   * @description EmailLog 생성
   * @return 성공 여부(boolean)
   */
  async createEmailLog(data: {
    user: User;
    type: EmailLogTypeEnum;
    template: EmailTemplateTypeEnum;
    subject: string;
    body: string;
    ipAddress: string;
    fingerprint?: object;
  }): Promise<boolean> {
    return await this.em.transactional(async (em): Promise<boolean> => {
      try {
        const { user, type, template, subject, body, ipAddress, fingerprint } =
          data;

        // EmailLog 생성
        const emailLog = new EmailLog({
          user,
          sender_email: process.env.EMAIL_FROM || '',
          type,
          template,
          subject,
          body,
          ip_address: ipAddress,
          fingerprint,
        });

        // 생성 일시 설정
        emailLog.created_at = new Date();

        // DB에 저장
        await em.persistAndFlush(emailLog);

        return true;
      } catch (e) {
        throw e;
      }
    });
  }
}

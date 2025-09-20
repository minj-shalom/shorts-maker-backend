import { Module } from '@nestjs/common';
import { config } from 'dotenv';
import { EmailService } from './application/email.service';
import { MailerModule } from '@nestjs-modules/mailer';
import { HandlebarsAdapter } from '@nestjs-modules/mailer/dist/adapters/handlebars.adapter';
import { join } from 'path';
import { handlebarsHelpers } from './helpers/handlebars-helpers';
import { CommonModule } from 'src/common/common.module';
import { LogModule } from '../log/log.module';

config({ path: `.env.${process.env.NODE_ENV}` });

@Module({
  imports: [
    CommonModule,
    LogModule,
    MailerModule.forRootAsync({
      useFactory: () => ({
        transport: {
          host: 'smtps.hiworks.com',
          port: 465,
          auth: {
            user: process.env.EMAIL_USERNAME,
            pass: process.env.EMAIL_PASSWORD,
          },
        },
        defaults: {
          from: `"Shorts Maker" <${process.env.EMAIL_FROM}>`,
        },
        template: {
          dir: join(process.cwd(), 'src/domain/email/templates'),
          adapter: new HandlebarsAdapter(handlebarsHelpers),
          options: {
            strict: true,
          },
        },
      }),
    }),
  ],
  providers: [EmailService],
  exports: [EmailService],
})
export class EmailModule {}

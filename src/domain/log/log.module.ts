import { Module } from '@nestjs/common';
import { config } from 'dotenv';
import { CommonModule } from 'src/common/common.module';
import { LogService } from './application/log.service';

config({ path: `.env.${process.env.NODE_ENV}` });

@Module({
  imports: [CommonModule],
  providers: [LogService],
  exports: [LogService],
})
export class LogModule {}

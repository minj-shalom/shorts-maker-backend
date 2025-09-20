import { forwardRef, Module } from '@nestjs/common';
import { config } from 'dotenv';
import { MikroOrmModule } from '@mikro-orm/nestjs';
import { CommonModule } from 'src/common/common.module';
import { User } from './domain/user.entity';
import { UserCustomRepository } from './repository/user.custom.repository';
import { UserController } from './presentation/user.controller';
import { UserService } from './application/user.service';
import { AuthModule } from '../auth/auth.module';

config({ path: `.env.${process.env.NODE_ENV}` });

@Module({
  imports: [
    forwardRef(() => AuthModule),
    CommonModule,
    MikroOrmModule.forFeature([User]),
  ],
  controllers: [UserController],
  providers: [UserService, UserCustomRepository],
  exports: [UserService],
})
export class UserModule {}

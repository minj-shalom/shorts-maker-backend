import { ApiProperty } from '@nestjs/swagger';
import { IsNotEmpty, IsString } from 'class-validator';

export class SignInDto {
  @IsString()
  @IsNotEmpty()
  @ApiProperty({ description: '아이디' })
  email: string;

  @IsString()
  @IsNotEmpty()
  @ApiProperty({ description: '비밀번호' })
  password: string;
}

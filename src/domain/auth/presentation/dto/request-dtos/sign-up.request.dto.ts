import { ApiProperty } from '@nestjs/swagger';
import { IsNotEmpty, IsObject, IsOptional, IsString } from 'class-validator';

export class SignUpDto {
  @IsString()
  @IsNotEmpty()
  @ApiProperty({ description: '이름' })
  name: string;

  @IsString()
  @IsNotEmpty()
  @ApiProperty({ description: '아이디' })
  email: string;

  @IsString()
  @IsNotEmpty()
  @ApiProperty({ description: '비밀번호' })
  password: string;

  @IsObject()
  @IsOptional()
  @ApiProperty({ description: '핑거프린트' })
  fingerprint?: object;
}

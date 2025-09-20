import { ApiProperty } from '@nestjs/swagger';
import { IsNotEmpty, IsObject, IsOptional, IsString } from 'class-validator';

export class ResendVerifyEmailTokenDto {
  @IsString()
  @IsNotEmpty()
  @ApiProperty({ description: '아이디' })
  email: string;

  @IsObject()
  @IsOptional()
  @ApiProperty({ description: '핑거프린트' })
  fingerprint?: object;
}

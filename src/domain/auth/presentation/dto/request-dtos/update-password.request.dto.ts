import { ApiProperty } from '@nestjs/swagger';
import { IsNotEmpty, IsObject, IsOptional, IsString } from 'class-validator';

export class UpdatePasswordDto {
  @IsString()
  @IsNotEmpty()
  @ApiProperty({ description: '비밀번호' })
  password: string;

  @IsObject()
  @IsOptional()
  @ApiProperty({ description: '핑거프린트' })
  fingerprint?: object;
}

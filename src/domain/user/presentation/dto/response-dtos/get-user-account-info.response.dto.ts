import { ApiProperty } from '@nestjs/swagger';
import { IsNotEmpty, IsNumber, IsOptional, IsString } from 'class-validator';
import { UserAccountRoleEnum } from 'src/domain/user/domain/status/UserAccountRoleEnum';
import { UserAccountStatusEnum } from 'src/domain/user/domain/status/UserAccountStatusEnum';

export class GetUserAccountInfoDto {
  @IsNumber()
  @IsNotEmpty()
  @ApiProperty({ description: '사용자 고유 식별자' })
  id!: number;

  @IsString()
  @IsNotEmpty()
  @ApiProperty({ description: '아이디' })
  email: string;

  @IsString()
  @IsNotEmpty()
  @ApiProperty({ description: '이름' })
  name: string;

  @IsString()
  @IsNotEmpty()
  @ApiProperty({ description: '권한' })
  role: UserAccountRoleEnum;

  @IsString()
  @IsNotEmpty()
  @ApiProperty({ description: '상태' })
  status: UserAccountStatusEnum;

  @IsString()
  @IsOptional()
  @ApiProperty({ description: '프로필 이미지 파일 경로' })
  profileImageFilePath?: string | null;

  @IsString()
  @IsNotEmpty()
  @ApiProperty({ description: '생성 일시' })
  createdAt: string;

  @IsString()
  @IsOptional()
  @ApiProperty({ description: '수정 일시' })
  updatedAt?: string | null;

  constructor(data: {
    id: number;
    email: string;
    name: string;
    role: UserAccountRoleEnum;
    status: UserAccountStatusEnum;
    profileImageFilePath?: string | null;
    createdAt: string;
    updatedAt?: string | null;
  }) {
    this.id = data.id;
    this.email = data.email;
    this.name = data.name;
    this.role = data.role;
    this.status = data.status;
    this.profileImageFilePath = data.profileImageFilePath;
    this.createdAt = data.createdAt;
    this.updatedAt = data.updatedAt;
  }
}

import { Injectable } from '@nestjs/common';
import { EntityManager } from '@mikro-orm/postgresql';
import { User } from '../domain/user.entity';
import { GetUserAccountInfoDto } from '../presentation/dto/response-dtos/get-user-account-info.response.dto';

@Injectable()
export class UserService {
  constructor(private readonly em: EntityManager) {}

  /**
   * @version v1.0
   * @date 2025-09-17
   * @author 이민재
   * @description 계정 정보 조회
   * @return GetUserAccountInfoDto
   */
  async getUserAccountInfo(data: {
    user: User;
  }): Promise<GetUserAccountInfoDto> {
    try {
      const { user } = data;

      // DTO로 변환해서 반환
      return new GetUserAccountInfoDto({
        id: user?.id,
        email: user?.email,
        name: user?.name,
        role: user?.role,
        status: user?.status,
        profileImageFilePath: user?.profile_image_file_path || null,
        createdAt: user?.created_at?.toISOString(),
        updatedAt: user?.updated_at?.toISOString() || null,
      });
    } catch (e) {
      throw e;
    }
  }
}

import {
  Injectable,
  NotFoundException,
  ForbiddenException,
} from '@nestjs/common';
import { InjectRepository } from '@mikro-orm/nestjs';
import { EntityManager, EntityRepository } from '@mikro-orm/sqlite';
import { wrap } from '@mikro-orm/core';

import { User } from './entities/user.entity.js';
import { UserRole } from './enums/user-role.enum.js';
import { UserResponseDto } from './dto/user-response.dto.js';
import { UpdateUserDto } from './dto/update-user.dto.js';
import { PageQueryDto, PageResponseDto } from '../common/dto/pagination.dto.js';

@Injectable()
export class UsersService {
  constructor(
    @InjectRepository(User)
    private readonly userRepository: EntityRepository<User>,
    private readonly em: EntityManager,
  ) {}

  /** 分頁查詢所有使用者 */
  async getUsers(
    query: PageQueryDto,
  ): Promise<PageResponseDto<UserResponseDto>> {
    const { page, limit } = query;

    const [users, total] = await this.userRepository.findAndCount(
      {},
      {
        limit,
        offset: (page - 1) * limit,
        orderBy: { id: 'ASC' },
      },
    );

    return {
      items: users.map((user) => wrap(user).toObject()),
      page,
      limit,
      total,
    };
  }

  /** 查詢指定使用者資料 */
  async getUserById(
    id: number,
    actorId: number,
    actorRole: UserRole,
  ): Promise<UserResponseDto> {
    // 確認是否為本人或管理員
    if (id !== actorId && actorRole !== UserRole.ADMIN) {
      throw new ForbiddenException('無權限查詢此使用者');
    }

    const user = await this.findUserById(id);

    return wrap(user).toObject();
  }

  /** 修改目前登入的使用者資料 */
  async updateMe(userId: number, dto: UpdateUserDto): Promise<UserResponseDto> {
    const user = await this.findUserById(userId);

    // 更新使用者名稱
    if (dto.displayName !== undefined) {
      user.displayName = dto.displayName.trim();
    }

    await this.em.flush();

    return wrap(user).toObject();
  }

  /** 依ID查詢使用者 */
  private async findUserById(id: number): Promise<User> {
    const user = await this.userRepository.findOne({ id });

    if (!user) {
      throw new NotFoundException('使用者不存在');
    }

    return user;
  }
}

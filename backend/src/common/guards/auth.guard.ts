import { Injectable, UnauthorizedException } from '@nestjs/common';
import type { CanActivate, ExecutionContext } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { InjectRepository } from '@mikro-orm/nestjs';
import { EntityRepository } from '@mikro-orm/sqlite';
import type { Request } from 'express';

import { User } from '../../users/entities/user.entity.js';
import type { UserRole } from '../../users/enums/user-role.enum.js';

export type AuthenticatedRequest = Request & {
  user: {
    id: number;
    role: UserRole;
  };
};

@Injectable()
export class AuthGuard implements CanActivate {
  constructor(
    private readonly jwtService: JwtService,
    @InjectRepository(User)
    private readonly userRepository: EntityRepository<User>,
  ) {}

  /** 驗證使用者登入身分 */
  async canActivate(context: ExecutionContext): Promise<boolean> {
    const request = context.switchToHttp().getRequest<AuthenticatedRequest>();

    // 取得Bearer Token
    const [type, accessToken] = request.headers.authorization?.split(' ') ?? [];

    if (type !== 'Bearer' || !accessToken) {
      throw new UnauthorizedException('尚未登入');
    }

    // 驗證JWT Token
    let payload: { sub: string; tokenType: 'access'; exp: number };

    try {
      payload = await this.jwtService.verifyAsync<typeof payload>(accessToken, {
        algorithms: ['HS256'],
        ignoreExpiration: false,
      });
    } catch {
      throw new UnauthorizedException('Token無效或已過期');
    }

    if (
      payload.tokenType !== 'access' ||
      typeof payload.sub !== 'string' ||
      typeof payload.exp !== 'number' ||
      !Number.isFinite(payload.exp)
    ) {
      throw new UnauthorizedException('Token無效');
    }

    // 取得使用者ID
    const userId = Number(payload.sub);

    if (!Number.isSafeInteger(userId) || userId <= 0) {
      throw new UnauthorizedException('Token無效');
    }

    // 取得最新使用者資料
    const user = await this.userRepository.findOne({
      id: userId,
    });

    if (!user) {
      throw new UnauthorizedException('使用者不存在');
    }

    // 儲存目前登入的使用者資訊
    request.user = {
      id: user.id,
      role: user.role,
    };

    return true;
  }
}

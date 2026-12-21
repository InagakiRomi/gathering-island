import {
  Injectable,
  Inject,
  ConflictException,
  UnauthorizedException,
} from '@nestjs/common';
import { InjectRepository } from '@mikro-orm/nestjs';
import { EntityManager, EntityRepository } from '@mikro-orm/sqlite';
import { UniqueConstraintViolationException, wrap } from '@mikro-orm/core';
import { JwtService } from '@nestjs/jwt';
import type { ConfigType } from '@nestjs/config';
import { createHash, randomUUID } from 'node:crypto';
import * as argon2 from 'argon2';

import { jwtConfig } from '../config/jwt.config.js';
import { User } from '../users/entities/user.entity.js';
import { RegisterRequestDto } from './dto/register-request.dto.js';
import { LoginRequestDto } from './dto/login-request.dto.js';
import { AuthResponseDto } from './dto/auth-response.dto.js';

type RefreshJwtPayload = {
  sub: string;
  tokenType: 'refresh';
  exp: number;
};

@Injectable()
export class AuthService {
  constructor(
    @InjectRepository(User)
    private readonly userRepository: EntityRepository<User>,
    private readonly em: EntityManager,
    private readonly jwtService: JwtService,
    @Inject(jwtConfig.KEY)
    private readonly jwt: ConfigType<typeof jwtConfig>,
  ) {}

  /** 註冊帳號 */
  async register(dto: RegisterRequestDto): Promise<AuthResponseDto> {
    const email = dto.email.trim().toLowerCase();
    const displayName = dto.displayName.trim();

    // 檢查電子郵件是否已註冊
    const existingUser = await this.userRepository.findOne({
      email,
    });

    if (existingUser) {
      throw new ConflictException('Email已經被註冊');
    }

    // 密碼雜湊
    const passwordHash = await argon2.hash(dto.password);

    // 建立新使用者
    const user = new User();
    user.email = email;
    user.displayName = displayName;
    user.passwordHash = passwordHash;

    // 儲存至資料庫
    try {
      await this.em.persist(user).flush();
    } catch (error) {
      if (error instanceof UniqueConstraintViolationException) {
        throw new ConflictException('Email已經被註冊');
      }

      throw error;
    }

    return {
      ...wrap(user).toObject(),
      accessToken: null,
      refreshToken: null,
    };
  }

  /** 登入帳號 */
  async login(dto: LoginRequestDto): Promise<AuthResponseDto> {
    const email = dto.email.trim().toLowerCase();

    // 查詢使用者
    const user = await this.userRepository.findOne({ email });

    if (!user) {
      throw new UnauthorizedException('帳號或密碼錯誤');
    }

    // 驗證密碼
    const isValid = await argon2.verify(user.passwordHash, dto.password);

    if (!isValid) {
      throw new UnauthorizedException('帳號或密碼錯誤');
    }

    // 簽發Access Token與Refresh Token
    const tokens = await this.createTokens(user);

    // 每個帳號只保留一組有效的Refresh Token
    const affected = await this.userRepository.nativeUpdate(
      { id: user.id },
      { refreshTokenHash: this.hashToken(tokens.refreshToken) },
    );

    if (affected !== 1) {
      throw new UnauthorizedException('使用者不存在');
    }

    return {
      ...wrap(user).toObject(),
      ...tokens,
    };
  }

  /** 更新Token */
  async refresh(refreshToken: string): Promise<AuthResponseDto> {
    const userId = await this.verifyRefreshToken(refreshToken);
    const oldHash = this.hashToken(refreshToken);

    // 查詢使用者與Refresh Token
    const user = await this.userRepository.findOne({
      id: userId,
      refreshTokenHash: oldHash,
    });

    if (!user) {
      throw new UnauthorizedException('Refresh Token無效或已被使用');
    }

    // 簽發新的Token
    const tokens = await this.createTokens(user);

    // 原子更新：舊Token只能成功交換一次
    const affected = await this.userRepository.nativeUpdate(
      { id: userId, refreshTokenHash: oldHash },
      { refreshTokenHash: this.hashToken(tokens.refreshToken) },
    );

    if (affected !== 1) {
      throw new UnauthorizedException('Refresh Token無效或已被使用');
    }

    return {
      ...wrap(user).toObject(),
      ...tokens,
    };
  }

  /** 登出並撤銷Refresh Token */
  async logout(refreshToken: string): Promise<void> {
    const userId = await this.verifyRefreshToken(refreshToken);

    const affected = await this.userRepository.nativeUpdate(
      {
        id: userId,
        refreshTokenHash: this.hashToken(refreshToken),
      },
      {
        refreshTokenHash: null,
      },
    );

    if (affected !== 1) {
      throw new UnauthorizedException('Refresh Token無效或已被使用');
    }
  }

  /** 簽發Access Token與Refresh Token */
  private async createTokens(
    user: User,
  ): Promise<{ accessToken: string; refreshToken: string }> {
    const [accessToken, refreshToken] = await Promise.all([
      // Access Token使用JwtModule預設設定
      this.jwtService.signAsync({
        sub: String(user.id),
        email: user.email,
        role: user.role,
        tokenType: 'access',
      }),

      // Refresh Token使用獨立設定
      this.jwtService.signAsync(
        {
          sub: String(user.id),
          tokenType: 'refresh',
          jti: randomUUID(),
        },
        {
          secret: this.jwt.refresh.secret,
          ...this.jwt.refresh.signOptions,
        },
      ),
    ]);

    return { accessToken, refreshToken };
  }

  /** 驗證Refresh Token並取得使用者ID */
  private async verifyRefreshToken(refreshToken: string): Promise<number> {
    let payload: RefreshJwtPayload;

    try {
      payload = await this.jwtService.verifyAsync<RefreshJwtPayload>(
        refreshToken,
        {
          secret: this.jwt.refresh.secret,
          ...this.jwt.refresh.verifyOptions,
        },
      );
    } catch {
      throw new UnauthorizedException('Refresh Token無效或已過期');
    }

    // 驗證Token Payload
    if (
      payload.tokenType !== 'refresh' ||
      typeof payload.sub !== 'string' ||
      typeof payload.exp !== 'number' ||
      !Number.isFinite(payload.exp)
    ) {
      throw new UnauthorizedException('Refresh Token無效');
    }

    // 驗證使用者ID
    const userId = Number(payload.sub);

    if (!Number.isSafeInteger(userId) || userId <= 0) {
      throw new UnauthorizedException('Refresh Token無效');
    }

    return userId;
  }

  /** Token雜湊 */
  private hashToken(token: string): string {
    return createHash('sha256').update(token).digest('hex');
  }
}

import {
  Injectable,
  ConflictException,
  UnauthorizedException,
} from '@nestjs/common';
import { InjectRepository } from '@mikro-orm/nestjs';
import { EntityManager, EntityRepository } from '@mikro-orm/sqlite';
import { UniqueConstraintViolationException, wrap } from '@mikro-orm/core';
import { JwtService } from '@nestjs/jwt';
import * as argon2 from 'argon2';

import { User } from '../users/entities/user.entity.js';
import { RegisterRequestDto } from './dto/register-request.dto.js';
import { LoginRequestDto } from './dto/login-request.dto.js';
import { AuthResponseDto } from './dto/auth-response.dto.js';

@Injectable()
export class AuthService {
  constructor(
    @InjectRepository(User)
    private readonly userRepository: EntityRepository<User>,
    private readonly em: EntityManager,
    private readonly jwtService: JwtService,
  ) {}

  /** 註冊帳號 */
  async register(dto: RegisterRequestDto): Promise<AuthResponseDto> {
    // 建立資料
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
      token: null,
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

    // 產生JWT Token
    const token = await this.jwtService.signAsync({
      sub: String(user.id),
      email: user.email,
      role: user.role,
    });

    return {
      ...wrap(user).toObject(),
      token,
    };
  }
}

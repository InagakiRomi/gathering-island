import type { EntityManager } from '@mikro-orm/core';
import { Seeder } from '@mikro-orm/seeder';
import { existsSync } from 'node:fs';
import { loadEnvFile } from 'node:process';
import { User } from '../users/entities/user.entity.js';
import { UserRole } from '../users/enums/user-role.enum.js';
import * as argon2 from 'argon2';

export class AdminSeeder extends Seeder {
  async run(em: EntityManager): Promise<void> {
    // 載入環境變數
    if (existsSync('.env')) {
      loadEnvFile('.env');
    }

    // 取得管理員帳號設定
    const email = process.env.ADMIN_EMAIL?.trim().toLowerCase();
    const password = process.env.ADMIN_PASSWORD;
    const displayName = process.env.ADMIN_DISPLAY_NAME?.trim() || '系統管理員';

    // 檢查管理員帳號設定
    if (!email || !password?.trim()) {
      console.warn('尚未建立管理員帳號，請設定 ADMIN_EMAIL 和 ADMIN_PASSWORD');
      return;
    }

    await em.transactional(async (tx) => {
      // 檢查帳號是否已存在
      const existingUser = await tx.findOne(User, { email });

      if (existingUser) return;

      // 密碼雜湊
      const hashedPassword = await argon2.hash(password);

      // 建立管理員帳號
      tx.create(User, {
        email,
        passwordHash: hashedPassword,
        displayName,
        role: UserRole.ADMIN,
      });
    });
  }
}

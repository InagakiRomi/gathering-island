import {
  Entity,
  PrimaryKey,
  Property,
  Enum,
} from '@mikro-orm/decorators/legacy';
import { UserRole } from '../enums/user-role.enum.js';
import type { Opt } from '@mikro-orm/core';

@Entity({ tableName: 'user', comment: '使用者' })
export class User {
  @PrimaryKey({ comment: '使用者ID' })
  id!: number;

  @Property({ comment: '電子郵件', unique: true })
  email!: string;

  @Property({ comment: '使用者名稱' })
  displayName!: string;

  @Property({ comment: '密碼雜湊值', hidden: true })
  passwordHash!: string;

  @Property({
    type: 'string',
    nullable: true,
    hidden: true,
    comment: 'Refresh Token雜湊值',
  })
  refreshTokenHash: string | null = null;

  @Enum({ items: UserRole, comment: '使用者角色' })
  role: UserRole = UserRole.USER;

  @Property({ comment: '帳號建立時間' })
  createdAt: Opt<Date> = new Date();

  @Property({ comment: '帳號最後更新時間', onUpdate: () => new Date() })
  updatedAt: Opt<Date> = new Date();
}

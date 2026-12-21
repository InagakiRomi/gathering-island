import type {
  EntityManager,
  EntityName,
  RequiredEntityData,
} from '@mikro-orm/core';
import { Seeder } from '@mikro-orm/seeder';
import { readFile } from 'node:fs/promises';

import { User } from '../users/entities/user.entity.js';
import { UserRole } from '../users/enums/user-role.enum.js';
import { Tag } from '../tags/entities/tag.entity.js';
import { Gathering } from '../gatherings/entities/gathering.entity.js';
import { Participant } from '../gatherings/entities/participant.entity.js';

export class DatabaseSeeder extends Seeder {
  async run(em: EntityManager): Promise<void> {
    // 已有資料則跳過
    if (
      (await em.count(User, { role: { $ne: UserRole.ADMIN } })) > 0 ||
      (await em.count(Tag)) > 0 ||
      (await em.count(Gathering)) > 0 ||
      (await em.count(Participant)) > 0
    ) {
      return;
    }

    // 依序匯入資料
    await this.importJson(em, User, 'users.json');
    await this.importJson(em, Tag, 'tags.json');
    await this.importJson(em, Gathering, 'gatherings.json');
    await this.importJson(em, Participant, 'participants.json');
  }

  // 讀取並匯入 JSON
  private async importJson<T extends object>(
    em: EntityManager,
    entity: EntityName<T>,
    fileName: string,
  ): Promise<void> {
    const path = new URL(`./data/${fileName}`, import.meta.url);
    const content = await readFile(path, 'utf-8');
    const data: RequiredEntityData<T>[] = JSON.parse(content);

    for (const item of data) {
      em.create(entity, item);
    }
  }
}

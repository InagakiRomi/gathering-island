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

    // 儲存主要資料
    await em.flush();

    // 匯入聚會與標籤關聯
    await this.importGatheringTags(em);

    await em.flush();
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

  // 匯入聚會與標籤關聯
  private async importGatheringTags(em: EntityManager): Promise<void> {
    const path = new URL('./data/gathering_tags.json', import.meta.url);

    const content = await readFile(path, 'utf-8');

    const data: {
      gatheringId: number;
      tagId: number;
    }[] = JSON.parse(content);

    for (const item of data) {
      const gathering = await em.findOneOrFail(Gathering, item.gatheringId, {
        populate: ['tags'],
      });

      const tag = em.getReference(Tag, item.tagId);

      gathering.tags.add(tag);
    }
  }
}

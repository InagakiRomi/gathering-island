import { Collection } from '@mikro-orm/core';
import type { Opt } from '@mikro-orm/core';
import {
  Entity,
  Enum,
  ManyToMany,
  PrimaryKey,
  Property,
} from '@mikro-orm/decorators/legacy';
import { GatheringStatus } from '../enums/gathering-status.enum.js';
import { GatheringType } from '../enums/gathering-type.enum.js';
import { Tag } from '../../tags/entities/tag.entity.js';

@Entity({ tableName: 'gathering', comment: '聚會' })
export class Gathering {
  @PrimaryKey({ comment: '聚會ID' })
  id!: number;

  @Property({ comment: '建立者ID', index: true })
  userId!: number;

  @Property({ comment: '聚會標題' })
  title!: string;

  @Property({ comment: '聚會描述', default: '' })
  description: string = '';

  @Property({ comment: '聚會地點' })
  location!: string;

  @Property({ comment: '報名人數上限' })
  participantNumbers!: number;

  @Property({ comment: '聚會費用', type: 'double' })
  price!: number;

  @Enum({ items: GatheringStatus, comment: '聚會狀態' })
  status: GatheringStatus = GatheringStatus.OPEN;

  @Enum({ items: GatheringType, comment: '聚會分類' })
  type: GatheringType = GatheringType.PARTY;

  @Property({ comment: '活動開始時間', index: true })
  startTime!: Date;

  @Property({ comment: '報名截止時間', type: 'datetime', nullable: true })
  deadline: Date | null = null;

  @ManyToMany(() => Tag, (tag) => tag.gatherings, { owner: true })
  tags = new Collection<Tag>(this);

  @Property({ comment: '是否封存', default: false })
  isArchived: boolean = false;

  @Property({ comment: '建立時間' })
  createdAt: Opt<Date> = new Date();

  @Property({ comment: '最後更新時間', onUpdate: () => new Date() })
  updatedAt: Opt<Date> = new Date();

  /** 依據聚會時間、報名截止時間及手動關閉狀態，計算目前聚會狀態 */
  calculateStatus(now = new Date()): GatheringStatus {
    // 已封存、手動關閉或已到達聚會開始時間：已關閉
    if (
      this.isArchived ||
      this.status === GatheringStatus.CLOSED ||
      this.startTime <= now
    ) {
      return GatheringStatus.CLOSED;
    }

    // 已達報名截止時間，但聚會尚未開始：即將舉行
    if (this.deadline !== null && this.deadline <= now) {
      return GatheringStatus.UPCOMING;
    }

    // 尚未截止報名或未設定報名截止時間：開放報名
    return GatheringStatus.OPEN;
  }
}

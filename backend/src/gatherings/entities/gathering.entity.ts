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
  description: Opt<string> = '';

  @Property({ comment: '聚會地點' })
  location!: string;

  @Property({ comment: '報名人數上限' })
  participantNumbers!: number;

  @Property({ comment: '目前報名人數', default: 0 })
  currentParticipantCount: Opt<number> = 0;

  @Property({ comment: '聚會費用', type: 'double' })
  price!: number;

  @Enum({ items: GatheringStatus, comment: '聚會狀態' })
  status: Opt<GatheringStatus> = GatheringStatus.OPEN;

  @Enum({ items: GatheringType, comment: '聚會分類' })
  type: Opt<GatheringType> = GatheringType.PARTY;

  @Property({ comment: '活動開始時間', index: true })
  startTime!: Date;

  @Property({ comment: '報名截止時間', type: 'datetime' })
  deadline!: Date;

  @ManyToMany(() => Tag, (tag) => tag.gatherings, { owner: true })
  tags = new Collection<Tag>(this);

  @Property({ comment: '是否封存', default: false })
  isArchived: Opt<boolean> = false;

  @Property({ comment: '建立時間' })
  createdAt: Opt<Date> = new Date();

  @Property({ comment: '最後更新時間', onUpdate: () => new Date() })
  updatedAt: Opt<Date> = new Date();
}

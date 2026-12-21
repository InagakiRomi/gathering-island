import type { Opt } from '@mikro-orm/core';
import { Entity, ManyToOne, PrimaryKey, Property, Unique } from '@mikro-orm/decorators/legacy';
import { Gathering } from './gathering.entity.js';
import { User } from '../../users/entities/user.entity.js';

@Entity({ tableName: 'participant', comment: '聚會報名紀錄' })
@Unique({ properties: ['gathering', 'user'] })
export class Participant {
  @PrimaryKey({ comment: '報名ID' })
  id!: number;

  @ManyToOne(() => Gathering)
  gathering!: Gathering;

  @ManyToOne(() => User)
  user!: User;

  @Property({ comment: '報名時間' })
  joinedAt: Opt<Date> = new Date();
}

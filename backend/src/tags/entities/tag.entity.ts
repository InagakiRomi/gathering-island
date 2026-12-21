import { Collection } from '@mikro-orm/core';
import {
  Entity,
  ManyToMany,
  PrimaryKey,
  Property,
} from '@mikro-orm/decorators/legacy';
import { Gathering } from '../../gatherings/entities/gathering.entity.js';

@Entity({ tableName: 'tag', comment: '聚會標籤' })
export class Tag {
  @PrimaryKey({ comment: '標籤ID' })
  id!: number;

  @Property({ comment: '標籤名稱', unique: true })
  tagName!: string;

  @ManyToMany(() => Gathering, (gathering) => gathering.tags, {
    hidden: true,
  })
  gatherings = new Collection<Gathering>(this);
}

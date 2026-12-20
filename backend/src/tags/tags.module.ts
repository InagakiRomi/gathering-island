import { Module } from '@nestjs/common';
import { MikroOrmModule } from '@mikro-orm/nestjs';
import { Tag } from './entities/tag.entity.js';
import { User } from '../users/entities/user.entity.js';
import { TagsController } from './tags.controller.js';
import { TagsService } from './tags.service.js';
import { AuthModule } from '../auth/auth.module.js';

@Module({
  imports: [MikroOrmModule.forFeature([Tag, User]), AuthModule],
  controllers: [TagsController],
  providers: [TagsService],
  exports: [TagsService],
})
export class TagsModule {}

import { Module } from '@nestjs/common';
import { MikroOrmModule } from '@mikro-orm/nestjs';
import { Gathering } from './entities/gathering.entity.js';
import { Participant } from './entities/participant.entity.js';
import { Tag } from '../tags/entities/tag.entity.js';
import { User } from '../users/entities/user.entity.js';
import { GatheringsController } from './gatherings.controller.js';
import { GatheringsService } from './gatherings.service.js';
import { ParticipantsController } from './participants.controller.js';
import { ParticipantsService } from './participants.service.js';
import { AuthModule } from '../auth/auth.module.js';
import { TagsModule } from '../tags/tags.module.js';

@Module({
  imports: [
    MikroOrmModule.forFeature([Gathering, Participant, Tag, User]),
    TagsModule,
    AuthModule,
  ],
  controllers: [GatheringsController, ParticipantsController],
  providers: [GatheringsService, ParticipantsService],
  exports: [GatheringsService, ParticipantsService],
})
export class GatheringsModule {}

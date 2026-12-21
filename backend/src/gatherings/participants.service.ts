import {
  BadRequestException,
  ConflictException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@mikro-orm/nestjs';
import { EntityManager, EntityRepository } from '@mikro-orm/sqlite';
import { UniqueConstraintViolationException, wrap } from '@mikro-orm/core';
import type { FilterQuery } from '@mikro-orm/core';

import { Gathering } from './entities/gathering.entity.js';
import { Participant } from './entities/participant.entity.js';
import { User } from '../users/entities/user.entity.js';
import { UserRole } from '../users/enums/user-role.enum.js';
import { GatheringStatus } from './enums/gathering-status.enum.js';
import { GetGatheringsQueryDto } from './dto/get-gatherings-query.dto.js';
import { GatheringResponseDto } from './dto/gathering-response.dto.js';
import { ParticipantResponseDto } from './dto/participant-response.dto.js';
import { UserResponseDto } from '../users/dto/user-response.dto.js';
import { PageResponseDto } from '../common/dto/pagination.dto.js';
import { GatheringsService } from './gatherings.service.js';

@Injectable()
export class ParticipantsService {
  constructor(
    @InjectRepository(Gathering)
    private readonly gatheringRepository: EntityRepository<Gathering>,
    private readonly em: EntityManager,
    private readonly gatheringsService: GatheringsService,
  ) {}

  /** 取得自己已報名的聚會清單 */
  async getParticipatedGatherings(
    query: GetGatheringsQueryDto,
    userId: number,
  ): Promise<PageResponseDto<GatheringResponseDto>> {
    const {
      page,
      limit,
      sortBy,
      sortOrder,
      type,
      isArchived,
      status,
      search,
      tag,
    } = query;
    const now = new Date();

    // 查詢使用者的報名紀錄
    const participants = await this.em.find(Participant, { user: userId });
    const gatheringIds = participants.map(
      (participant) => participant.gathering.id,
    );

    if (gatheringIds.length === 0) {
      return { items: [], page, limit, total: 0 };
    }

    // 建立查詢條件
    const filter: FilterQuery<Gathering> = { id: { $in: gatheringIds } };

    if (type !== undefined) filter.type = type;
    if (isArchived !== undefined) filter.isArchived = isArchived;
    if (search?.trim()) filter.title = { $like: `%${search.trim()}%` };
    if (tag?.trim()) filter.tags = { $some: { tagName: tag.trim() } };
    if (status !== undefined) filter.status = status;

    // 查詢聚會清單及總筆數
    const [gatherings, total] = await this.gatheringRepository.findAndCount(
      filter,
      {
        populate: ['tags'],
        orderBy:
          sortBy === 'id'
            ? { id: sortOrder }
            : { [sortBy]: sortOrder, id: 'ASC' },
        limit,
        offset: (page - 1) * limit,
      },
    );

    // 整理回傳資料
    const items = await Promise.all(
      gatherings.map(async (gathering) => ({
        ...wrap(gathering).toObject(),
        status: this.gatheringsService.calculateStatus(gathering, now),
        tags: gathering.tags.getItems().map((tag) => tag.tagName),
        currentParticipantCount: await this.em.count(Participant, {
          gathering: gathering.id,
        }),
      })),
    );

    return { items, page, limit, total };
  }

  /** 取得聚會報名使用者清單 */
  async getGatheringParticipants(
    id: number,
    userId: number,
    userRole: UserRole,
  ): Promise<UserResponseDto[]> {
    // 查詢聚會
    const gathering = await this.findGatheringById(id);

    // 檢查是否為聚會建立者或管理員
    if (gathering.userId !== userId && userRole !== UserRole.ADMIN) {
      throw new ForbiddenException('無權限操作此聚會');
    }

    // 查詢報名使用者清單
    const participants = await this.em.find(
      Participant,
      { gathering: id },
      {
        populate: ['user'],
        orderBy: { joinedAt: 'ASC', id: 'ASC' },
      },
    );

    return participants.map(({ user }) => ({
      id: user.id,
      email: user.email,
      displayName: user.displayName,
      role: user.role,
      createdAt: user.createdAt,
      updatedAt: user.updatedAt,
    }));
  }

  /** 報名聚會 */
  async joinGathering(
    id: number,
    userId: number,
  ): Promise<ParticipantResponseDto> {
    try {
      return await this.em.transactional(async (em) => {
        // 查詢聚會並檢查報名狀態
        const gathering = await this.findGatheringById(id, em);
        this.validateOpenGathering(gathering, '報名');

        // 檢查是否為聚會建立者
        if (gathering.userId === userId) {
          throw new BadRequestException('建立者不能報名自己的聚會');
        }

        // 檢查是否已報名
        const existingParticipant = await em.findOne(Participant, {
          gathering: id,
          user: userId,
        });

        if (existingParticipant) {
          throw new ConflictException('已報名此聚會');
        }

        // 檢查報名人數上限
        const participantCount = await em.count(Participant, { gathering: id });

        if (participantCount >= gathering.participantNumbers) {
          throw new BadRequestException('聚會報名人數已滿');
        }

        // 建立報名資料
        const participant = new Participant();
        participant.gathering = gathering;
        participant.user = em.getReference(User, userId);

        // 更新目前報名人數並儲存資料
        gathering.currentParticipantCount = participantCount + 1;
        await em.persist(participant).flush();

        // 回傳報名資料
        return {
          id: participant.id,
          gatheringId: participant.gathering.id,
          userId: participant.user.id,
          joinedAt: participant.joinedAt,
        };
      });
    } catch (error) {
      // 處理同時報名造成的唯一鍵衝突
      if (error instanceof UniqueConstraintViolationException) {
        throw new ConflictException('已報名此聚會');
      }

      throw error;
    }
  }

  /** 取消報名聚會 */
  async leaveGathering(id: number, userId: number): Promise<void> {
    return this.em.transactional(async (em) => {
      // 查詢聚會並檢查報名狀態
      const gathering = await this.findGatheringById(id, em);
      this.validateOpenGathering(gathering, '取消報名');

      // 查詢報名資料
      const participant = await em.findOne(Participant, {
        gathering: id,
        user: userId,
      });

      if (!participant) {
        throw new BadRequestException('尚未報名此聚會');
      }

      // 更新目前報名人數並刪除報名資料
      const participantCount = await em.count(Participant, { gathering: id });
      gathering.currentParticipantCount = Math.max(0, participantCount - 1);
      await em.remove(participant).flush();
    });
  }

  /** 依ID取得聚會Entity */
  private async findGatheringById(
    id: number,
    em: EntityManager = this.em,
  ): Promise<Gathering> {
    if (!Number.isInteger(id) || id <= 0) {
      throw new BadRequestException('聚會ID必須為正整數');
    }

    const gathering = await em.findOne(Gathering, { id });

    if (!gathering) {
      throw new NotFoundException('聚會不存在');
    }

    return gathering;
  }

  /** 檢查聚會是否仍在報名中 */
  private validateOpenGathering(
    gathering: Gathering,
    action: '報名' | '取消報名',
  ): void {
    if (
      this.gatheringsService.calculateStatus(gathering) !== GatheringStatus.OPEN
    ) {
      const message = gathering.isArchived ? '已封存的聚會' : '非報名中的聚會';
      throw new BadRequestException(`${message}不可${action}`);
    }
  }
}

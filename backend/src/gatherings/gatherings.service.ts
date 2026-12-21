import {
  BadRequestException,
  ForbiddenException,
  Injectable,
  NotFoundException,
  Logger,
} from '@nestjs/common';
import { InjectRepository } from '@mikro-orm/nestjs';
import { EntityManager, EntityRepository } from '@mikro-orm/sqlite';
import { wrap } from '@mikro-orm/core';
import type { FilterQuery } from '@mikro-orm/core';

import { Gathering } from './entities/gathering.entity.js';
import { Participant } from './entities/participant.entity.js';
import { GatheringStatus } from './enums/gathering-status.enum.js';
import { GatheringType } from './enums/gathering-type.enum.js';
import { CreateGatheringDto } from './dto/create-gathering.dto.js';
import { UpdateGatheringDto } from './dto/update-gathering.dto.js';
import { GetGatheringsQueryDto } from './dto/get-gatherings-query.dto.js';
import { GatheringResponseDto } from './dto/gathering-response.dto.js';
import { PageResponseDto } from '../common/dto/pagination.dto.js';
import { TagsService } from '../tags/tags.service.js';

@Injectable()
export class GatheringsService {
  private readonly logger = new Logger(GatheringsService.name);

  constructor(
    @InjectRepository(Gathering)
    private readonly gatheringRepository: EntityRepository<Gathering>,
    private readonly em: EntityManager,
    private readonly tagsService: TagsService,
  ) {}

  /** 取得聚會清單 */
  async getGatherings(
    query: GetGatheringsQueryDto,
  ): Promise<PageResponseDto<GatheringResponseDto>> {
    const {
      page,
      limit,
      sortBy,
      sortOrder,
      userId,
      status,
      type,
      isArchived,
      tag,
    } = query;

    const now = new Date();
    const offset = (page - 1) * limit;

    // 建立查詢條件
    const filter: FilterQuery<Gathering> = {};

    if (userId !== undefined) filter.userId = userId;
    if (type !== undefined) filter.type = type;
    if (isArchived !== undefined) filter.isArchived = isArchived;
    if (tag) filter.tags = { $some: { tagName: tag.trim() } };

    // 依目前時間篩選聚會狀態
    if (status !== undefined) {
      filter.$and = [this.getStatusFilter(status, now)];
    }

    // 查詢聚會清單及總筆數
    const [gatherings, total] =
      String(sortBy) === 'status'
        ? await this.findGatheringsByStatusOrder(
            filter,
            String(sortOrder),
            limit,
            offset,
            now,
          )
        : await this.gatheringRepository.findAndCount(filter, {
            populate: ['tags'],
            orderBy: { [sortBy]: sortOrder },
            limit,
            offset,
          });

    // 整理回傳資料
    const items = await Promise.all(
      gatherings.map(async (gathering) => ({
        ...wrap(gathering).toObject(),
        status: this.calculateStatus(gathering, now),
        tags: gathering.tags.getItems().map((tag) => tag.tagName),
        currentParticipantCount: await this.em.count(Participant, {
          gathering: gathering.id,
        }),
      })),
    );

    return { items, page, limit, total };
  }

  /** 取得單筆聚會 */
  async getGatheringById(id: number): Promise<GatheringResponseDto> {
    // 查詢聚會
    const gathering = await this.gatheringRepository.findOne(
      { id },
      {
        populate: ['tags'],
      },
    );

    // 確認聚會是否存在
    if (!gathering) {
      throw new NotFoundException('找不到此聚會');
    }

    // 整理回傳資料
    return {
      ...wrap(gathering).toObject(),
      status: this.calculateStatus(gathering),
      tags: gathering.tags.getItems().map((tag) => tag.tagName),
      currentParticipantCount: await this.em.count(Participant, {
        gathering: gathering.id,
      }),
    };
  }

  /** 新增聚會 */
  async createGathering(
    dto: CreateGatheringDto,
    userId: number,
  ): Promise<GatheringResponseDto> {
    // 建立資料
    const title = dto.title.trim();
    const description = dto.description?.trim() ?? '';
    const location = dto.location.trim();
    const startTime = new Date(dto.startTime);
    const deadline = new Date(dto.deadline);
    const now = new Date();

    // 檢查聚會標題及地點
    if (!title || !location) {
      throw new BadRequestException('聚會標題及地點不可為空白');
    }

    // 驗證聚會時間
    this.validateGatheringTime(startTime, deadline, now);

    return this.em.transactional(async (em) => {
      // 建立新聚會
      const gathering = new Gathering();
      gathering.userId = userId;
      gathering.title = title;
      gathering.description = description;
      gathering.location = location;
      gathering.participantNumbers = dto.participantNumbers;
      gathering.price = dto.price;
      gathering.type = dto.type ?? GatheringType.PARTY;
      gathering.startTime = startTime;
      gathering.deadline = deadline;
      gathering.status = GatheringStatus.OPEN;

      // 建立標籤關聯
      if (dto.tags?.length) {
        const tags = await this.tagsService.findOrCreateTags(dto.tags, em);
        gathering.tags.set(tags);
      }

      // 儲存至資料庫
      await em.persist(gathering).flush();

      // 回傳聚會資料
      return {
        ...wrap(gathering).toObject(),
        status: this.calculateStatus(gathering),
        tags: gathering.tags.getItems().map((tag) => tag.tagName),
      };
    });
  }

  /** 修改聚會 */
  async updateGathering(
    id: number,
    dto: UpdateGatheringDto,
    userId: number,
  ): Promise<GatheringResponseDto> {
    return this.em.transactional(async (em) => {
      // 依聚會ID查詢資料
      const gathering = await em.findOne(
        Gathering,
        { id },
        { populate: ['tags'] },
      );

      // 檢查聚會是否存在
      if (!gathering) {
        throw new NotFoundException('聚會不存在');
      }

      // 檢查是否為聚會建立者
      if (gathering.userId !== userId) {
        throw new ForbiddenException('不可修改其他使用者建立的聚會');
      }

      // 檢查聚會是否已封存
      if (gathering.isArchived) {
        throw new BadRequestException('已封存的聚會不可修改');
      }

      // 檢查聚會即時狀態
      if (this.calculateStatus(gathering) !== GatheringStatus.OPEN) {
        throw new BadRequestException('非報名中的聚會不可修改');
      }

      // 檢查不可為null的欄位
      if (
        dto.title === null ||
        dto.location === null ||
        dto.participantNumbers === null ||
        dto.price === null ||
        dto.type === null ||
        dto.startTime === null ||
        dto.deadline === null ||
        dto.tags === null
      ) {
        throw new BadRequestException('修改欄位不可為null');
      }

      // 建立資料
      const title = dto.title?.trim() ?? gathering.title;
      const location = dto.location?.trim() ?? gathering.location;

      const startTime =
        dto.startTime !== undefined
          ? new Date(dto.startTime)
          : gathering.startTime;

      const deadline =
        dto.deadline !== undefined
          ? new Date(dto.deadline)
          : gathering.deadline;

      // 檢查聚會標題及地點
      if (!title || !location) {
        throw new BadRequestException('聚會標題及地點不可為空白');
      }

      // 驗證聚會時間
      this.validateGatheringTime(startTime, deadline);

      // 檢查報名人數上限
      if (dto.participantNumbers !== undefined) {
        const participantCount = await em.count(Participant, {
          gathering: id,
        });

        if (dto.participantNumbers < participantCount) {
          throw new BadRequestException('報名人數上限不可低於目前報名人數');
        }
      }

      // 修改封存狀態
      if (dto.isArchived !== undefined) {
        gathering.isArchived = dto.isArchived;

        // 封存時同步關閉聚會
        if (dto.isArchived) {
          gathering.status = GatheringStatus.CLOSED;
        }
      }

      // 修改聚會資料
      gathering.title = title;
      gathering.location = location;
      gathering.startTime = startTime;
      gathering.deadline = deadline;
      gathering.participantNumbers =
        dto.participantNumbers ?? gathering.participantNumbers;
      gathering.price = dto.price ?? gathering.price;
      gathering.type = dto.type ?? gathering.type;

      // 修改聚會描述
      if (dto.description !== undefined) {
        gathering.description = dto.description?.trim() ?? '';
      }

      // 修改標籤關聯
      if (dto.tags !== undefined) {
        const tags = await this.tagsService.findOrCreateTags(dto.tags, em);
        gathering.tags.set(tags);
      }

      // 儲存至資料庫
      await em.flush();

      // 回傳聚會資料
      return {
        ...wrap(gathering).toObject(),
        status: this.calculateStatus(gathering),
        tags: gathering.tags.getItems().map((tag) => tag.tagName),
      };
    });
  }

  /** 封存聚會（軟刪除） */
  async deleteGathering(
    id: number,
    userId: number,
  ): Promise<GatheringResponseDto> {
    // 建立封存資料
    const dto: UpdateGatheringDto = {
      isArchived: true,
    };

    // 更新聚會資料
    return this.updateGathering(id, dto, userId);
  }

  /** 計算目前聚會狀態 */
  public calculateStatus(
    gathering: Gathering,
    now = new Date(),
  ): GatheringStatus {
    // 已封存、手動關閉或已到活動開始時間
    if (
      gathering.isArchived ||
      gathering.status === GatheringStatus.CLOSED ||
      gathering.startTime <= now
    ) {
      return GatheringStatus.CLOSED;
    }

    // 已到報名截止時間
    if (gathering.deadline && gathering.deadline <= now) {
      return GatheringStatus.UPCOMING;
    }

    // 報名中
    return GatheringStatus.OPEN;
  }

  /** 批次更新聚會狀態 */
  public async updateGatheringStatuses(): Promise<void> {
    const em = this.em.fork();
    const now = new Date();

    // 查詢尚未關閉且已到狀態切換時間的聚會
    const gatherings = await em.find(Gathering, {
      isArchived: false,
      status: { $ne: GatheringStatus.CLOSED },
      $or: [
        { startTime: { $lte: now } },
        {
          status: GatheringStatus.OPEN,
          deadline: { $lte: now },
        },
      ],
    });

    let updatedCount = 0;

    // 重新計算聚會狀態
    for (const gathering of gatherings) {
      const status = this.calculateStatus(gathering, now);

      if (gathering.status !== status) {
        gathering.status = status;
        updatedCount++;
      }
    }

    // 有狀態變更才更新資料庫
    if (updatedCount > 0) {
      await em.flush();
    }

    this.logger.log(`聚會狀態更新完成，共更新 ${updatedCount} 筆`);
  }

  /** 建立即時聚會狀態查詢條件 */
  private getStatusFilter(
    status: GatheringStatus,
    now: Date,
  ): FilterQuery<Gathering> {
    switch (status) {
      // 已關閉
      case GatheringStatus.CLOSED:
        return {
          $or: [
            { isArchived: true },
            { status: GatheringStatus.CLOSED },
            { startTime: { $lte: now } },
          ],
        };

      // 等待活動開始
      case GatheringStatus.UPCOMING:
        return {
          isArchived: false,
          status: { $ne: GatheringStatus.CLOSED },
          startTime: { $gt: now },
          deadline: { $lte: now },
        };

      // 報名中
      case GatheringStatus.OPEN:
        return {
          isArchived: false,
          status: { $ne: GatheringStatus.CLOSED },
          startTime: { $gt: now },
          deadline: { $gt: now },
        };

      default:
        throw new BadRequestException('聚會狀態不正確');
    }
  }

  /** 依即時狀態排序及分頁 */
  private async findGatheringsByStatusOrder(
    filter: FilterQuery<Gathering>,
    sortOrder: string,
    limit: number,
    offset: number,
    now: Date,
  ): Promise<[Gathering[], number]> {
    const statuses = [
      GatheringStatus.OPEN,
      GatheringStatus.UPCOMING,
      GatheringStatus.CLOSED,
    ];

    // 降冪排序時反轉狀態順序
    if (sortOrder.toUpperCase() === 'DESC') {
      statuses.reverse();
    }

    const gatherings: Gathering[] = [];
    let total = 0;
    let remainingOffset = offset;

    // 依狀態順序查詢聚會
    for (const status of statuses) {
      const statusFilter: FilterQuery<Gathering> = {
        $and: [filter, this.getStatusFilter(status, now)],
      };

      const count = await this.gatheringRepository.count(statusFilter);
      total += count;

      // 跳過不在目前頁面的資料
      if (remainingOffset >= count) {
        remainingOffset -= count;
        continue;
      }

      // 查詢目前頁面所需的資料
      if (gatherings.length < limit) {
        const items = await this.gatheringRepository.find(statusFilter, {
          populate: ['tags'],
          orderBy: { id: 'ASC' },
          limit: limit - gatherings.length,
          offset: remainingOffset,
        });

        gatherings.push(...items);
      }

      remainingOffset = 0;
    }

    return [gatherings, total];
  }

  /** 驗證聚會時間 */
  private validateGatheringTime(
    startTime: Date,
    deadline: Date,
    now = new Date(),
  ): void {
    if (
      !Number.isFinite(startTime.getTime()) ||
      !Number.isFinite(deadline.getTime())
    ) {
      throw new BadRequestException('聚會時間格式不正確');
    }

    if (startTime <= now) {
      throw new BadRequestException('活動開始時間必須晚於現在');
    }

    if (deadline <= now) {
      throw new BadRequestException('報名截止時間必須晚於現在');
    }

    if (deadline > startTime) {
      throw new BadRequestException('報名截止時間不可晚於活動開始時間');
    }
  }
}

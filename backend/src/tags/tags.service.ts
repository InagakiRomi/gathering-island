import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@mikro-orm/nestjs';
import { EntityManager, EntityRepository } from '@mikro-orm/sqlite';
import { raw } from '@mikro-orm/core';
import { Tag } from './entities/tag.entity.js';
import { Gathering } from '../gatherings/entities/gathering.entity.js';
import { CreateTagDto } from './dto/create-tag.dto.js';
import { TagResponseDto } from './dto/tag-response.dto.js';
import { PageQueryDto, PageResponseDto } from '../common/dto/pagination.dto.js';

@Injectable()
export class TagsService {
  constructor(
    @InjectRepository(Tag)
    private readonly tagRepository: EntityRepository<Tag>,
    private readonly em: EntityManager,
  ) {}

  /** 分頁查詢標籤清單 */
  async getTags(query: PageQueryDto): Promise<PageResponseDto<TagResponseDto>> {
    // 取得分頁參數
    const { page, limit } = query;

    // 查詢本頁標籤清單及標籤總筆數
    const [tags, total] = await this.tagRepository.findAndCount(
      {},
      {
        limit,
        offset: (page - 1) * limit,
        orderBy: { id: 'ASC' },
      },
    );

    // 取得本頁所有標籤ID
    const tagIds = tags.map((tag) => tag.id);

    // 建立標籤使用次數對照表（標籤ID、使用次數）
    const usageCounts = new Map<number, number>();

    // 本頁有標籤時才查詢使用次數
    if (tagIds.length > 0) {
      // 統計各標籤被聚會引用的次數
      const rows = await this.em
        .createQueryBuilder(Gathering, 'g')
        // 關聯聚會與標籤資料
        .join('g.tags', 't')
        // 取得標籤ID及使用次數
        .select([raw('t.id as tag_id'), raw('count(*) as usage_count')])
        // 僅統計本頁標籤
        .where({ 't.id': { $in: tagIds } })
        // 依標籤ID分組統計
        .groupBy('t.id')
        // 執行查詢並保留原始欄位名稱
        .execute<{ tag_id: number; usage_count: number | string }[]>(
          'all',
          false,
        );

      // 將查詢結果存入標籤使用次數對照表
      for (const row of rows) {
        usageCounts.set(Number(row.tag_id), Number(row.usage_count));
      }
    }

    // 組合標籤資料及使用次數
    const items = tags.map((tag) => ({
      id: tag.id,
      tagName: tag.tagName,
      usageCount: usageCounts.get(tag.id) ?? 0,
    }));

    // 回傳分頁查詢結果
    return {
      items,
      page,
      limit,
      total,
    };
  }

  /** 依標籤名稱查詢ID */
  async getTagIdByName(tagName: string): Promise<{ tagId: number }> {
    // 驗證標籤名稱並移除前後空白
    const name = this.validateTagName(tagName);

    // 依標籤名稱查詢資料
    const tag = await this.tagRepository.findOne({
      tagName: name,
    });

    // 確認標籤是否存在
    if (!tag) {
      throw new NotFoundException('標籤不存在');
    }

    // 回傳標籤ID
    return { tagId: tag.id };
  }

  /** 取得既有標籤或新增標籤 */
  async findOrCreateTag(dto: CreateTagDto): Promise<TagResponseDto> {
    // 驗證標籤名稱並移除前後空白
    const tagName = this.validateTagName(dto.tagName);

    // 新增標籤，若名稱已存在則保留原資料
    const tag = await this.em.upsert(
      Tag,
      { tagName },
      {
        onConflictFields: ['tagName'],
        onConflictAction: 'ignore',
      },
    );

    // 回傳標籤資料
    return {
      id: tag.id,
      tagName: tag.tagName,
    };
  }

  /** 刪除未被聚會引用的標籤 */
  async deleteTag(id: number): Promise<void> {
    // 開啟交易，確保查詢與刪除在同一交易內執行
    await this.em.transactional(async (em) => {
      // 依標籤ID查詢資料
      const tag = await em.findOne(Tag, { id });

      // 確認標籤是否存在
      if (!tag) {
        throw new NotFoundException('標籤不存在');
      }

      // 統計使用此標籤的聚會數量
      const usageCount = await em.count(Gathering, {
        tags: { id },
      });

      // 標籤仍被聚會使用時禁止刪除
      if (usageCount > 0) {
        throw new ConflictException(
          `此標籤仍被 ${usageCount} 筆聚會使用，無法刪除`,
        );
      }

      // 刪除標籤並寫入資料庫
      await em.remove(tag).flush();
    });
  }

  /** 驗證標籤名稱 */
  private validateTagName(tagName: string): string {
    // 確認標籤名稱為字串且不可為空白
    if (typeof tagName !== 'string' || !tagName.trim()) {
      throw new BadRequestException('標籤名稱不可為空白');
    }

    // 移除標籤名稱前後空白
    return tagName.trim();
  }
}

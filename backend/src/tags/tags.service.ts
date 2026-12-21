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
    const { page, limit } = query;

    // 查詢本頁標籤及總筆數
    const [tags, total] = await this.tagRepository.findAndCount(
      {},
      {
        limit,
        offset: (page - 1) * limit,
        orderBy: { id: 'ASC' },
      },
    );

    return {
      items: await this.toTagResponses(tags),
      page,
      limit,
      total,
    };
  }

  /** 批次新增或取得標籤 */
  async createTagsWithUsageCount(
    tagNames: string[],
  ): Promise<TagResponseDto[]> {
    const tags = await this.findOrCreateTags(tagNames);

    return this.toTagResponses(tags);
  }

  /** 批次取得既有標籤或新增標籤 */
  async findOrCreateTags(
    tagNames: string[],
    em: EntityManager = this.em,
  ): Promise<Tag[]> {
    // 驗證標籤名稱並移除重複項目
    const names = [
      ...new Set(tagNames.map((name) => this.validateTagName(name))),
    ];

    // 無標籤時回傳空陣列
    if (names.length === 0) return [];

    // 批次查詢既有標籤
    const existingTags = await em.find(Tag, {
      tagName: { $in: names },
    });

    // 建立既有標籤名稱集合
    const existingNames = new Set(existingTags.map((tag) => tag.tagName));

    // 篩選尚未建立的標籤名稱
    const newNames = names.filter((name) => !existingNames.has(name));

    // 建立新標籤
    const newTags = newNames.map((tagName) => em.create(Tag, { tagName }));

    // 有新標籤時才寫入資料庫
    if (newTags.length > 0) {
      await em.persist(newTags).flush();
    }

    // 回傳既有標籤及新標籤
    return [...existingTags, ...newTags];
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

  /** 組合標籤資料及使用次數 */
  private async toTagResponses(tags: Tag[]): Promise<TagResponseDto[]> {
    if (tags.length === 0) return [];

    // 取得標籤 ID
    const tagIds = tags.map((tag) => tag.id);

    // 批次統計標籤使用次數
    const rows = await this.em
      .createQueryBuilder(Gathering, 'g')
      .join('g.tags', 't')
      .select([raw('t.id as tag_id'), raw('count(*) as usage_count')])
      .where({ 't.id': { $in: tagIds } })
      .groupBy('t.id')
      .execute<{ tag_id: number; usage_count: number | string }[]>(
        'all',
        false,
      );

    // 建立使用次數對照表
    const usageCounts = new Map(
      rows.map((row) => [Number(row.tag_id), Number(row.usage_count)]),
    );

    console.log('標籤 ID：', tagIds);
    console.log('統計結果：', rows);

    // 組合回傳資料
    return tags.map((tag) => ({
      id: tag.id,
      tagName: tag.tagName,
      usageCount: usageCounts.get(tag.id) ?? 0,
    }));
  }
}

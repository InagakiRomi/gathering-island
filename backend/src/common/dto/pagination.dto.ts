import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Min } from 'class-validator';

/** 分頁查詢 */
export class PageQueryDto {
  // 目前頁數
  @ApiPropertyOptional({ type: Number, default: 1 })
  @Min(1)
  page: number;

  // 每頁資料數量
  @ApiPropertyOptional({ type: Number, default: 20 })
  @Min(1)
  limit: number;
}

/** 分頁回傳 */
export class PageResponseDto<T> extends PageQueryDto {
  // 資料列表
  items!: T[];

  // 資料總筆數
  @ApiProperty({ type: Number })
  total!: number;
}

import { ApiPropertyOptional } from '@nestjs/swagger';
import { Transform } from 'class-transformer';
import { IsIn, IsOptional, IsString } from 'class-validator';
import { PageQueryDto } from './pagination.dto.js';

const SORT_ORDERS = ['ASC', 'DESC'] as const;

export type SortOrder = (typeof SORT_ORDERS)[number];

const DEFAULT_SORT_ORDER: SortOrder = 'ASC';

/** 建立共用清單查詢 DTO */
export function createListQueryDto<T extends string>(
  sortFields: readonly T[],
  defaultSortBy: T,
) {
  const fields = [...sortFields];

  class ListQueryDto extends PageQueryDto {
    // 排序欄位
    @ApiPropertyOptional({
      type: String,
      enum: fields,
      default: defaultSortBy,
    })
    @IsIn(fields)
    sortBy: T = defaultSortBy;

    // 排序方向
    @ApiPropertyOptional({
      enum: SORT_ORDERS,
      default: DEFAULT_SORT_ORDER,
    })
    @Transform(({ value }) =>
      typeof value === 'string' ? value.toUpperCase() : value,
    )
    @IsIn(SORT_ORDERS)
    sortOrder: SortOrder = DEFAULT_SORT_ORDER;

    // 關鍵字搜尋
    @ApiPropertyOptional()
    @IsOptional()
    @IsString()
    search?: string;
  }

  return ListQueryDto;
}

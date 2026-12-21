import { ApiPropertyOptional } from '@nestjs/swagger';
import {
  IsBoolean,
  IsEnum,
  IsInt,
  IsNotEmpty,
  IsOptional,
  IsString,
  Min,
} from 'class-validator';
import { createListQueryDto } from '../../common/dto/list-query.dto.js';
import { ToBoolean } from '../../common/decorators/query-transform.decorator.js';
import { GatheringStatus } from '../enums/gathering-status.enum.js';
import { GatheringType } from '../enums/gathering-type.enum.js';
import { Type } from 'class-transformer';

// 允許使用的排序欄位
const SORT_FIELDS = [
  'id',
  'participantNumbers',
  'price',
  'startTime',
  'deadline',
  'createdAt',
] as const;

export class GetGatheringsQueryDto extends createListQueryDto(
  SORT_FIELDS,
  'id',
) {
  @ApiPropertyOptional()
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  userId?: number;

  @ApiPropertyOptional({ enum: GatheringStatus })
  @IsOptional()
  @IsEnum(GatheringStatus)
  status?: GatheringStatus;

  @ApiPropertyOptional({ enum: GatheringType })
  @IsOptional()
  @IsEnum(GatheringType)
  type?: GatheringType;

  @ApiPropertyOptional()
  @IsOptional()
  @ToBoolean()
  @IsBoolean()
  isArchived?: boolean;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  @IsNotEmpty()
  tag?: string;
}

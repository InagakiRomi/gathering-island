import { ApiPropertyOptional, PartialType } from '@nestjs/swagger';
import { IsBoolean, IsOptional } from 'class-validator';
import { CreateGatheringDto } from './create-gathering.dto.js';

export class UpdateGatheringDto extends PartialType(CreateGatheringDto, {
  skipNullProperties: false,
}) {
  @ApiPropertyOptional({ example: true, description: '是否封存' })
  @IsOptional()
  @IsBoolean()
  isArchived?: boolean;
}

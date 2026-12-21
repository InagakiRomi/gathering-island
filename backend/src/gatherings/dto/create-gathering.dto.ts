import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import {
  ArrayMaxSize,
  IsArray,
  IsDateString,
  IsEnum,
  IsInt,
  IsNotEmpty,
  IsNumber,
  IsOptional,
  IsString,
  Min,
} from 'class-validator';
import { GatheringType } from '../enums/gathering-type.enum.js';
import { Type } from 'class-transformer';

export class CreateGatheringDto {
  @ApiProperty({ example: '桌遊聚會' })
  @IsString()
  @IsNotEmpty()
  title!: string;

  @ApiPropertyOptional({
    example: '歡迎新手參加',
    type: String,
    nullable: true,
  })
  @IsOptional()
  @IsString()
  description?: string | null;

  @ApiProperty({ example: '台北車站' })
  @IsString()
  @IsNotEmpty()
  location!: string;

  @ApiProperty({ example: 10 })
  @Type(() => Number)
  @IsInt()
  @Min(1)
  participantNumbers!: number;

  @ApiProperty({ example: 0 })
  @IsNumber()
  @Min(0)
  price!: number;

  @ApiPropertyOptional({ enum: GatheringType, default: GatheringType.PARTY })
  @IsOptional()
  @IsEnum(GatheringType)
  type?: GatheringType;

  @ApiProperty({ example: '2027-01-20T14:00:00+08:00' })
  @IsDateString({ strict: true })
  startTime!: string;

  @ApiProperty({ example: '2027-01-19T18:00:00+08:00' })
  @IsDateString({ strict: true })
  deadline!: string;

  @ApiPropertyOptional({ type: [String], example: ['桌遊', '新手'] })
  @IsOptional()
  @IsArray()
  @ArrayMaxSize(30)
  @IsString({ each: true })
  @IsNotEmpty({ each: true })
  tags?: string[];
}

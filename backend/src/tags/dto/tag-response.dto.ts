import { ApiProperty } from '@nestjs/swagger';

/** 標籤回傳資料 */
export class TagResponseDto {
  @ApiProperty({ description: '標籤ID', example: 1 })
  id!: number;

  @ApiProperty({ description: '標籤名稱', example: '桌遊' })
  tagName!: string;
}

/** 包含使用次數的標籤回傳資料 */
export class TagWithUsageCountResponseDto extends TagResponseDto {
  @ApiProperty({ description: '引用此標籤的聚會數量' })
  usageCount!: number;
}
